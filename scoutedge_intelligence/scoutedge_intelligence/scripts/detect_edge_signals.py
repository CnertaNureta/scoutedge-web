"""Detect pre-match edge signals and fan out via the dispatch API.

Runs every 30 minutes from GitHub Actions (see
``.github/workflows/scoutedge_intelligence_cron.yml``). Logic:

1. Query ``value_bets`` joined to ``matches`` for rows where
   ``edge >= EDGE_THRESHOLD`` (default 0.05) and the match kicks off in
   the next 24 hours.
2. Derive ``outcome`` (``home`` / ``draw`` / ``away``) from
   ``value_bets.team_id`` vs. ``matches.home_team_id`` /
   ``matches.away_team_id``. Rows whose ``team_id`` matches neither are
   treated as draw selections.
3. Compute ``dedup_key = "{match_id}:{outcome}:{utc_hour_bucket}"`` and
   insert into ``scout_edge_signals`` with ``ON CONFLICT DO NOTHING`` —
   the table's UNIQUE constraint is the primary dedup gate.
4. For each newly-inserted signal, POST to ``/api/scout/dispatch`` with
   the service-role bearer. Capture the current ``predictions.sb_*``
   snapshot into ``odds_captures`` (snapshot_type='live').
5. The dispatch endpoint marks ``scout_edge_signals.dispatched_at`` once
   fan-out completes; this script does NOT touch that column.

Run with ``python -m scoutedge_intelligence.scripts.detect_edge_signals``.
"""

from __future__ import annotations

import argparse
import asyncio
import os
from datetime import UTC, datetime
from typing import Any

import httpx
import structlog
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from scoutedge_intelligence.utils.db_urls import coerce_async_database_url

logger = structlog.get_logger(__name__)

DEFAULT_EDGE_THRESHOLD = 0.05
SEVERITY_CRITICAL = 0.12
SEVERITY_HIGH = 0.08
DISPATCH_TIMEOUT_SECONDS = 10.0


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def severity_for_edge(edge: float) -> str:
    """Map edge_pct → severity. Boundaries follow spec §7."""
    if edge >= SEVERITY_CRITICAL:
        return "critical"
    if edge >= SEVERITY_HIGH:
        return "high"
    return "medium"


def derive_outcome(team_id: str | None, home_team_id: str, away_team_id: str) -> str:
    """Map a ``value_bets.team_id`` to one of (home, draw, away).

    ``team_id IS NULL`` or a value matching neither home nor away is
    treated as a draw selection.
    """
    if team_id == home_team_id:
        return "home"
    if team_id == away_team_id:
        return "away"
    return "draw"


def hour_bucket(now: datetime | None = None) -> str:
    """Return the UTC hour bucket used in ``dedup_key`` (YYYYMMDDHH)."""
    return (now or datetime.now(UTC)).strftime("%Y%m%d%H")


# ---------------------------------------------------------------------------
# Core query
# ---------------------------------------------------------------------------


_QUALIFYING_VALUE_BETS_SQL = text(
    """
    SELECT vb.match_id,
           vb.team_id,
           vb.market,
           vb.our_probability,
           vb.market_probability,
           vb.edge,
           vb.best_odds,
           vb.best_bookmaker,
           m.home_team_id,
           m.away_team_id,
           m.kickoff_utc
    FROM value_bets vb
    JOIN matches m ON m.id = vb.match_id
    WHERE vb.edge >= :threshold
      AND vb.market = 'h2h'
      AND m.kickoff_utc BETWEEN NOW() AND NOW() + INTERVAL '24 hours'
      AND m.finished = FALSE
    """
)


async def fetch_qualifying_value_bets(
    session: AsyncSession, *, threshold: float
) -> list[dict[str, Any]]:
    """Return value_bets rows that qualify for edge signal generation."""
    result = await session.execute(_QUALIFYING_VALUE_BETS_SQL, {"threshold": threshold})
    rows = result.mappings().all()
    return [dict(r) for r in rows]


# ---------------------------------------------------------------------------
# Insert + odds snapshot
# ---------------------------------------------------------------------------


_INSERT_SIGNAL_SQL = text(
    """
    INSERT INTO scout_edge_signals (
        match_id, signal_type, market, outcome,
        model_prob, bookmaker_prob, edge_pct,
        best_odds, best_bookmaker, severity, dedup_key
    )
    VALUES (
        :match_id, 'pre_match_edge', :market, :outcome,
        :model_prob, :bookmaker_prob, :edge_pct,
        :best_odds, :best_bookmaker, :severity, :dedup_key
    )
    ON CONFLICT (match_id, signal_type, dedup_key) DO NOTHING
    RETURNING id
    """
)


_SNAPSHOT_PREDICTION_SQL = text(
    """
    SELECT sb_home_win_prob, sb_draw_prob, sb_away_win_prob,
           sb_home_odds_dec, sb_draw_odds_dec, sb_away_odds_dec,
           sb_source
    FROM predictions
    WHERE match_id = :match_id
    ORDER BY generated_at DESC
    LIMIT 1
    """
)


_INSERT_ODDS_CAPTURE_SQL = text(
    """
    INSERT INTO odds_captures (
        match_id, snapshot_type,
        home_odds, draw_odds, away_odds,
        home_prob, draw_prob, away_prob,
        source
    )
    VALUES (
        :match_id, 'live',
        :home_odds, :draw_odds, :away_odds,
        :home_prob, :draw_prob, :away_prob,
        COALESCE(:source, 'the_odds_api')
    )
    """
)


async def snapshot_odds(session: AsyncSession, match_id: str) -> None:
    """Capture the latest ``predictions.sb_*`` row into ``odds_captures``.

    Skipped silently if no prediction row exists yet (detect job may fire
    before precompute on a fresh match).
    """
    result = await session.execute(_SNAPSHOT_PREDICTION_SQL, {"match_id": match_id})
    row = result.first()
    if row is None:
        return
    (
        home_prob,
        draw_prob,
        away_prob,
        home_odds,
        draw_odds,
        away_odds,
        sb_source,
    ) = row
    await session.execute(
        _INSERT_ODDS_CAPTURE_SQL,
        {
            "match_id": match_id,
            "home_odds": home_odds,
            "draw_odds": draw_odds,
            "away_odds": away_odds,
            "home_prob": home_prob,
            "draw_prob": draw_prob,
            "away_prob": away_prob,
            "source": sb_source,
        },
    )


# ---------------------------------------------------------------------------
# Dispatch HTTP call
# ---------------------------------------------------------------------------


async def post_dispatch(signal_id: str) -> bool:
    """Call ``POST /api/scout/dispatch`` for a freshly inserted signal."""
    base = os.environ.get("NEXT_PUBLIC_APP_URL", "").rstrip("/")
    if not base:
        logger.error("detect_edge_signals.no_dispatch_url", signal_id=signal_id)
        return False
    service_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")
    if not service_key:
        logger.error("detect_edge_signals.no_service_role_key", signal_id=signal_id)
        return False

    url = f"{base}/api/scout/dispatch"
    try:
        async with httpx.AsyncClient(timeout=DISPATCH_TIMEOUT_SECONDS) as client:
            resp = await client.post(
                url,
                headers={"Authorization": f"Bearer {service_key}"},
                json={"signal_id": signal_id},
            )
        if resp.status_code >= 400:
            logger.warning(
                "detect_edge_signals.dispatch_failed",
                signal_id=signal_id,
                status=resp.status_code,
                body=resp.text[:300],
            )
            return False
        return True
    except httpx.HTTPError as exc:
        logger.warning(
            "detect_edge_signals.dispatch_error", signal_id=signal_id, error=str(exc)
        )
        return False


# ---------------------------------------------------------------------------
# Orchestration
# ---------------------------------------------------------------------------


async def process_value_bet(
    session: AsyncSession, vb: dict[str, Any]
) -> str | None:
    """Insert a signal row for one value_bet. Returns the new signal id, or None
    if the dedup constraint short-circuited the insert.
    """
    outcome = derive_outcome(vb["team_id"], vb["home_team_id"], vb["away_team_id"])
    edge = float(vb["edge"])
    dedup_key = f"{vb['match_id']}:{outcome}:{hour_bucket()}"
    params = {
        "match_id": vb["match_id"],
        "market": vb["market"],
        "outcome": outcome,
        "model_prob": float(vb["our_probability"]),
        "bookmaker_prob": float(vb["market_probability"]),
        "edge_pct": edge,
        "best_odds": float(vb["best_odds"]),
        "best_bookmaker": vb["best_bookmaker"],
        "severity": severity_for_edge(edge),
        "dedup_key": dedup_key,
    }
    result = await session.execute(_INSERT_SIGNAL_SQL, params)
    row = result.first()
    if row is None:
        return None
    return str(row[0])


async def run(threshold: float) -> dict[str, int]:
    """Detect, persist, snapshot, and dispatch in one pass.

    Returns a small summary dict for the cron log.
    """
    database_url = os.environ.get("DATABASE_URL", "")
    if not database_url:
        raise RuntimeError("DATABASE_URL is required")

    engine = create_async_engine(coerce_async_database_url(database_url), echo=False)
    session_factory = async_sessionmaker(engine, expire_on_commit=False)

    summary = {"qualifying": 0, "inserted": 0, "dispatched": 0, "skipped_dedup": 0}
    try:
        async with session_factory() as session:
            value_bets = await fetch_qualifying_value_bets(session, threshold=threshold)
            summary["qualifying"] = len(value_bets)
            logger.info(
                "detect_edge_signals.qualifying", count=len(value_bets), threshold=threshold
            )

            new_signal_ids: list[str] = []
            seen_match_ids: set[str] = set()
            for vb in value_bets:
                signal_id = await process_value_bet(session, vb)
                if signal_id is None:
                    summary["skipped_dedup"] += 1
                    continue
                summary["inserted"] += 1
                new_signal_ids.append(signal_id)
                if vb["match_id"] not in seen_match_ids:
                    await snapshot_odds(session, vb["match_id"])
                    seen_match_ids.add(vb["match_id"])
            await session.commit()

        # Dispatch HTTP calls are outside the DB session — fail-soft so a
        # single bad webhook can't block the rest.
        dispatch_results = await asyncio.gather(
            *(post_dispatch(sid) for sid in new_signal_ids), return_exceptions=False
        )
        summary["dispatched"] = sum(1 for ok in dispatch_results if ok)
    finally:
        await engine.dispose()

    logger.info("detect_edge_signals.done", **summary)
    return summary


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(prog="detect_edge_signals")
    parser.add_argument(
        "--threshold",
        type=float,
        default=DEFAULT_EDGE_THRESHOLD,
        help=f"Minimum value_bets.edge to qualify (default {DEFAULT_EDGE_THRESHOLD}).",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> None:
    args = parse_args(argv)
    asyncio.run(run(args.threshold))


if __name__ == "__main__":
    main()

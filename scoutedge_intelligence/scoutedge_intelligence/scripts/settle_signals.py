"""Settle unsettled scout signals against final match outcomes.

Runs hourly from GitHub Actions. For each ``scout_signal_log`` row where
``settled_at IS NULL``:

1. Look up the underlying ``scout_edge_signals`` row + its match.
2. If ``matches.finished = FALSE`` skip — the match hasn't ended yet.
3. Otherwise compare ``scout_edge_signals.outcome`` against
   ``matches.actual_outcome`` and set ``outcome_correct`` + ``settled_at``.

``matches.actual_outcome`` is one of ``home_win``, ``draw``, ``away_win``
(see ``20260331000000_create_core_football_schema.sql`` /
``backfill_match_results.py``). The signal column stores the shorter
``home`` / ``draw`` / ``away``. The two mapping suffixes are normalised
in the WHERE clause via ``starts_with``.

Run with ``python -m scoutedge_intelligence.scripts.settle_signals``.
"""

from __future__ import annotations

import argparse
import asyncio
import os
from typing import Any

import structlog
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from scoutedge_intelligence.utils.db_urls import coerce_async_database_url

logger = structlog.get_logger(__name__)

DEFAULT_BATCH_LIMIT = 500


_UNSETTLED_SIGNALS_SQL = text(
    """
    SELECT sl.id          AS log_id,
           sl.user_id     AS user_id,
           sl.signal_id   AS signal_id,
           s.outcome      AS signal_outcome,
           m.finished     AS finished,
           m.actual_outcome AS actual_outcome,
           m.id           AS match_id
    FROM scout_signal_log sl
    JOIN scout_edge_signals s ON s.id = sl.signal_id
    JOIN matches m ON m.id = s.match_id
    WHERE sl.settled_at IS NULL
    ORDER BY sl.created_at ASC
    LIMIT :limit
    """
)


_UPDATE_LOG_SQL = text(
    """
    UPDATE scout_signal_log
    SET outcome_correct = :correct,
        settled_at = NOW()
    WHERE id = :log_id
      AND settled_at IS NULL
    """
)


def _actual_to_short(actual: str | None) -> str | None:
    """Map ``home_win`` / ``draw`` / ``away_win`` → ``home`` / ``draw`` / ``away``."""
    if actual is None:
        return None
    if actual == "draw":
        return "draw"
    if actual.startswith("home"):
        return "home"
    if actual.startswith("away"):
        return "away"
    return None


async def settle_one(session: AsyncSession, row: dict[str, Any]) -> bool:
    """Settle a single log row. Returns True when the row was updated."""
    if not row["finished"]:
        return False
    actual_short = _actual_to_short(row["actual_outcome"])
    if actual_short is None:
        logger.warning(
            "settle_signals.missing_actual_outcome",
            log_id=str(row["log_id"]),
            match_id=str(row["match_id"]),
        )
        return False
    correct = actual_short == row["signal_outcome"]
    await session.execute(
        _UPDATE_LOG_SQL, {"correct": correct, "log_id": row["log_id"]}
    )
    return True


async def run(limit: int) -> dict[str, int]:
    """Process up to ``limit`` unsettled signals. Returns a summary dict."""
    database_url = os.environ.get("DATABASE_URL", "")
    if not database_url:
        raise RuntimeError("DATABASE_URL is required")

    engine = create_async_engine(coerce_async_database_url(database_url), echo=False)
    session_factory = async_sessionmaker(engine, expire_on_commit=False)

    summary = {"scanned": 0, "settled": 0, "skipped_unfinished": 0}
    try:
        async with session_factory() as session:
            result = await session.execute(_UNSETTLED_SIGNALS_SQL, {"limit": limit})
            rows = [dict(r) for r in result.mappings().all()]
            summary["scanned"] = len(rows)
            for row in rows:
                if not row["finished"]:
                    summary["skipped_unfinished"] += 1
                    continue
                if await settle_one(session, row):
                    summary["settled"] += 1
            await session.commit()
    finally:
        await engine.dispose()

    logger.info("settle_signals.done", **summary)
    return summary


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(prog="settle_signals")
    parser.add_argument(
        "--limit",
        type=int,
        default=DEFAULT_BATCH_LIMIT,
        help=f"Maximum unsettled rows to scan per run (default {DEFAULT_BATCH_LIMIT}).",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> None:
    args = parse_args(argv)
    asyncio.run(run(args.limit))


if __name__ == "__main__":
    main()

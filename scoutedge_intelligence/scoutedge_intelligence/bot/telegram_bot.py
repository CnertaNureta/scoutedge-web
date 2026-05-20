"""Scout Pass Edge — Telegram bot (polling mode).

Long-poll Telegram for commands from Scout Pass subscribers:

* ``/start``        – intro + linking instructions
* ``/link <token>`` – consume a 6-char token from Upstash Redis and bind
                      this chat to the user's ``scout_alert_subscriptions``
                      row
* ``/pause``        – pause Telegram alerts (``telegram_paused = TRUE``)
* ``/resume``       – resume Telegram alerts
* ``/signals``      – last 5 signals dispatched to this user
* ``/help``         – command list

Reads the link token from the Next.js side's Upstash Redis via the REST
API (``UPSTASH_REDIS_REST_URL`` / ``UPSTASH_REDIS_REST_TOKEN``) — the
Python service's own Redis is a separate instance and not used here
(see spec §10.8).

Run as ``python -m scoutedge_intelligence.bot.telegram_bot``. The
GitHub Actions ``telegram_bot`` job restarts the process before the 6 h
runner timeout — graceful SIGINT/SIGTERM handlers below allow the bot
to drain in-flight updates before exit.
"""

from __future__ import annotations

import asyncio
import os
import signal
from contextlib import suppress
from typing import Any

import httpx
import structlog
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from telegram import Update
from telegram.ext import (
    Application,
    ApplicationBuilder,
    CommandHandler,
    ContextTypes,
)

from scoutedge_intelligence.utils.db_urls import coerce_async_database_url

logger = structlog.get_logger(__name__)

# ---------------------------------------------------------------------------
# Static text
# ---------------------------------------------------------------------------

_START_TEXT = (
    "Welcome to ScoutEdge Scout Pass.\n\n"
    "To receive pre-match edge alerts here, open your dashboard at "
    "scoutedge.app/dashboard/scout, click *Link Telegram*, and send the "
    "6-character token back to me with `/link <token>`.\n\n"
    "Type `/help` for the command list."
)

_HELP_TEXT = (
    "Commands:\n"
    "`/start` – intro and linking instructions\n"
    "`/link <token>` – link your Telegram account to Scout Pass\n"
    "`/pause` – pause edge alerts\n"
    "`/resume` – resume edge alerts\n"
    "`/signals` – your last 5 dispatched signals\n"
    "`/help` – this message"
)


# ---------------------------------------------------------------------------
# Dependency wiring
# ---------------------------------------------------------------------------


def _require_env(name: str) -> str:
    value = os.environ.get(name)
    if not value:
        raise RuntimeError(f"{name} environment variable is required")
    return value


async def _redis_get_link_user(token: str) -> str | None:
    """Look up a link token in the Next.js-side Upstash Redis.

    Returns the bound ``user_id`` (UUID string) or ``None`` if the token is
    missing/expired.
    """
    base = _require_env("UPSTASH_REDIS_REST_URL").rstrip("/")
    auth = _require_env("UPSTASH_REDIS_REST_TOKEN")
    url = f"{base}/get/telegram_link:{token}"
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(url, headers={"Authorization": f"Bearer {auth}"})
            resp.raise_for_status()
            payload: dict[str, Any] = resp.json()
    except (httpx.HTTPError, ValueError) as exc:
        logger.warning("telegram_bot.redis_get_failed", token=token, error=str(exc))
        return None
    result = payload.get("result")
    return result if isinstance(result, str) and result else None


async def _redis_del_link(token: str) -> None:
    base = _require_env("UPSTASH_REDIS_REST_URL").rstrip("/")
    auth = _require_env("UPSTASH_REDIS_REST_TOKEN")
    url = f"{base}/del/telegram_link:{token}"
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            await client.post(url, headers={"Authorization": f"Bearer {auth}"})
    except httpx.HTTPError as exc:
        # Token expiry is harmless; log but keep going.
        logger.info("telegram_bot.redis_del_failed", token=token, error=str(exc))


# ---------------------------------------------------------------------------
# DB session helper
# ---------------------------------------------------------------------------


def _build_session_factory() -> async_sessionmaker[AsyncSession]:
    database_url = _require_env("DATABASE_URL")
    engine = create_async_engine(coerce_async_database_url(database_url), echo=False)
    return async_sessionmaker(engine, expire_on_commit=False)


# ---------------------------------------------------------------------------
# Command handlers
# ---------------------------------------------------------------------------


async def _cmd_start(update: Update, _: ContextTypes.DEFAULT_TYPE) -> None:
    if update.message is None:
        return
    await update.message.reply_text(_START_TEXT, parse_mode="Markdown")


async def _cmd_help(update: Update, _: ContextTypes.DEFAULT_TYPE) -> None:
    if update.message is None:
        return
    await update.message.reply_text(_HELP_TEXT, parse_mode="Markdown")


async def _cmd_link(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if update.message is None or update.effective_chat is None:
        return
    args = context.args or []
    if len(args) != 1 or len(args[0]) < 4 or len(args[0]) > 16:
        await update.message.reply_text(
            "Usage: `/link <token>` — get your token from the Scout Pass "
            "dashboard.",
            parse_mode="Markdown",
        )
        return

    token = args[0].strip()
    user_id = await _redis_get_link_user(token)
    if user_id is None:
        await update.message.reply_text(
            "That token is invalid or expired. Generate a new one from your "
            "dashboard and try again within 10 minutes."
        )
        return

    chat_id = str(update.effective_chat.id)
    session_factory: async_sessionmaker[AsyncSession] = context.bot_data["session_factory"]
    async with session_factory() as session:
        await session.execute(
            text(
                """
                INSERT INTO scout_alert_subscriptions (user_id, telegram_chat_id)
                VALUES (:user_id, :chat_id)
                ON CONFLICT (user_id) DO UPDATE
                SET telegram_chat_id = EXCLUDED.telegram_chat_id,
                    telegram_paused = FALSE,
                    updated_at = NOW()
                """
            ),
            {"user_id": user_id, "chat_id": chat_id},
        )
        await session.commit()

    await _redis_del_link(token)
    logger.info("telegram_bot.linked", user_id=user_id, chat_id=chat_id)
    await update.message.reply_text(
        "Linked. You'll receive pre-match edge alerts here. Use `/pause` "
        "to mute or `/signals` to review recent picks.",
        parse_mode="Markdown",
    )


async def _set_paused(
    update: Update, context: ContextTypes.DEFAULT_TYPE, paused: bool
) -> None:
    if update.message is None or update.effective_chat is None:
        return
    chat_id = str(update.effective_chat.id)
    session_factory: async_sessionmaker[AsyncSession] = context.bot_data["session_factory"]
    async with session_factory() as session:
        result = await session.execute(
            text(
                """
                UPDATE scout_alert_subscriptions
                SET telegram_paused = :paused, updated_at = NOW()
                WHERE telegram_chat_id = :chat_id
                RETURNING user_id
                """
            ),
            {"paused": paused, "chat_id": chat_id},
        )
        row = result.first()
        await session.commit()

    if row is None:
        await update.message.reply_text(
            "This chat isn't linked yet. Run `/link <token>` first."
        )
        return

    msg = "Alerts paused." if paused else "Alerts resumed."
    await update.message.reply_text(msg)


async def _cmd_pause(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    await _set_paused(update, context, paused=True)


async def _cmd_resume(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    await _set_paused(update, context, paused=False)


async def _cmd_signals(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if update.message is None or update.effective_chat is None:
        return
    chat_id = str(update.effective_chat.id)
    session_factory: async_sessionmaker[AsyncSession] = context.bot_data["session_factory"]
    async with session_factory() as session:
        result = await session.execute(
            text(
                """
                SELECT s.outcome, s.edge_pct, s.severity, s.best_odds,
                       sl.captured_odds, sl.outcome_correct, sl.created_at
                FROM scout_signal_log sl
                JOIN scout_edge_signals s ON s.id = sl.signal_id
                JOIN scout_alert_subscriptions sub ON sub.user_id = sl.user_id
                WHERE sub.telegram_chat_id = :chat_id
                  AND sl.channel = 'telegram'
                ORDER BY sl.created_at DESC
                LIMIT 5
                """
            ),
            {"chat_id": chat_id},
        )
        rows = result.fetchall()

    if not rows:
        await update.message.reply_text(
            "No signals yet. We'll DM you the moment we spot one."
        )
        return

    lines = ["*Recent signals*\n"]
    for row in rows:
        outcome, edge_pct, severity, _best, captured, correct, created = row
        status = "pending" if correct is None else ("won" if correct else "lost")
        lines.append(
            f"• {created:%Y-%m-%d %H:%M} – pick *{outcome}* "
            f"@ {captured:.2f} – edge {float(edge_pct) * 100:.1f}% "
            f"({severity}) – {status}"
        )
    await update.message.reply_text("\n".join(lines), parse_mode="Markdown")


# ---------------------------------------------------------------------------
# Application builder + entry point
# ---------------------------------------------------------------------------


def build_application(
    *,
    bot_token: str | None = None,
    session_factory: async_sessionmaker[AsyncSession] | None = None,
) -> Application:
    """Wire handlers, DB session factory, and Telegram client into one Application.

    Splitting this out lets tests construct an Application with an injected
    session factory and stubbed token; the entry point uses real env vars.
    """
    token = bot_token or _require_env("TELEGRAM_BOT_TOKEN")
    factory = session_factory or _build_session_factory()

    app: Application = ApplicationBuilder().token(token).build()
    app.bot_data["session_factory"] = factory

    app.add_handler(CommandHandler("start", _cmd_start))
    app.add_handler(CommandHandler("help", _cmd_help))
    app.add_handler(CommandHandler("link", _cmd_link))
    app.add_handler(CommandHandler("pause", _cmd_pause))
    app.add_handler(CommandHandler("resume", _cmd_resume))
    app.add_handler(CommandHandler("signals", _cmd_signals))
    return app


async def _run() -> None:
    app = build_application()
    stop_event = asyncio.Event()
    loop = asyncio.get_running_loop()
    for sig in (signal.SIGINT, signal.SIGTERM):
        with suppress(NotImplementedError):
            loop.add_signal_handler(sig, stop_event.set)

    logger.info("telegram_bot.starting")
    await app.initialize()
    await app.start()
    assert app.updater is not None  # noqa: S101 — guarded by python-telegram-bot API
    await app.updater.start_polling(allowed_updates=Update.ALL_TYPES)
    try:
        await stop_event.wait()
    finally:
        logger.info("telegram_bot.shutting_down")
        await app.updater.stop()
        await app.stop()
        await app.shutdown()


def main() -> None:
    asyncio.run(_run())


if __name__ == "__main__":
    main()

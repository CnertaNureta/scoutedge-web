import { NextRequest } from 'next/server'
import { randomBytes } from 'crypto'
import { requireScoutPass } from '@/lib/scout-pass/auth'
import { apiError, apiSuccess } from '@/lib/api-v1/response'
import { getRedis } from '@/lib/scout-pass/redis'

export const dynamic = 'force-dynamic'

const TOKEN_LEN = 6
const TOKEN_TTL_SEC = 600
// Avoid ambiguous chars: O, 0, I, 1, L
const TOKEN_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

function generateToken(): string {
  const bytes = randomBytes(TOKEN_LEN)
  let out = ''
  for (let i = 0; i < TOKEN_LEN; i++) {
    out += TOKEN_ALPHABET[bytes[i] % TOKEN_ALPHABET.length]
  }
  return out
}

/** POST — generate a 6-char Telegram link token, store in Redis (TTL 600s). */
export async function POST(req: NextRequest) {
  const ctx = await requireScoutPass(req)
  if (!ctx) return apiError('unauthorized', 401)

  const redis = getRedis()
  if (!redis) return apiError('Telegram linking unavailable', 503)

  const token = generateToken()
  try {
    await redis.set(`telegram_link:${token}`, ctx.user.id, { ex: TOKEN_TTL_SEC })
  } catch {
    return apiError('Failed to issue token', 500)
  }

  const botUsername =
    process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ?? 'ScoutEdgeBot'

  return apiSuccess({
    token,
    expires_in: TOKEN_TTL_SEC,
    bot_username: botUsername,
  })
}

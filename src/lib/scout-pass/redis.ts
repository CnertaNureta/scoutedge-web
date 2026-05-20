import { Redis } from '@upstash/redis'

let _client: Redis | null = null

/**
 * Returns a singleton Upstash Redis REST client.
 * Returns null if env vars are absent (local dev without Redis).
 */
export function getRedis(): Redis | null {
  if (_client) return _client
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null
  _client = new Redis({ url, token })
  return _client
}

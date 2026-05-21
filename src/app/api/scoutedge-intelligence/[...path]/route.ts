import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

interface RouteContext {
  params: Promise<{ path?: string[] }>
}

const DEFAULT_UPSTREAM_BASE_URL = 'https://scoutedge-intelligence.fly.dev/api'
const BODYLESS_METHODS = new Set(['GET', 'HEAD'])
const MAX_BODYLESS_ATTEMPTS = 3
const RETRY_DELAY_MS = 500

function getUpstreamBaseUrl(): string {
  const configured =
    process.env.SCOUTEDGE_API_URL ??
    process.env.NEXT_PUBLIC_SCOUTEDGE_API_URL ??
    DEFAULT_UPSTREAM_BASE_URL

  return configured.replace(/\/+$/, '')
}

function getForwardHeaders(req: NextRequest): Headers {
  const headers = new Headers()
  const accept = req.headers.get('accept')
  const contentType = req.headers.get('content-type')

  if (accept) headers.set('accept', accept)
  if (contentType) headers.set('content-type', contentType)
  if (process.env.SCOUTEDGE_API_KEY) {
    headers.set('x-api-key', process.env.SCOUTEDGE_API_KEY)
  }

  return headers
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function shouldRetryUpstream(req: NextRequest, response: Response, attempt: number): boolean {
  return (
    BODYLESS_METHODS.has(req.method) &&
    attempt < MAX_BODYLESS_ATTEMPTS &&
    response.status >= 500
  )
}

function isCacheableMatchPrediction(
  req: NextRequest,
  path: string[],
  response: Response,
): boolean {
  return (
    req.method === 'GET' &&
    response.ok &&
    path.length === 3 &&
    path[0] === 'predict' &&
    path[1] === 'match'
  )
}

async function fetchUpstreamWithRetry(
  req: NextRequest,
  upstreamUrl: URL,
): Promise<{ response: Response; attempts: number }> {
  const maxAttempts = BODYLESS_METHODS.has(req.method) ? MAX_BODYLESS_ATTEMPTS : 1
  const body = BODYLESS_METHODS.has(req.method) ? undefined : await req.arrayBuffer()
  let lastError: unknown

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await fetch(upstreamUrl, {
        method: req.method,
        headers: getForwardHeaders(req),
        body,
        cache: 'no-store',
      })

      if (!shouldRetryUpstream(req, response, attempt)) {
        return { response, attempts: attempt }
      }

      await response.arrayBuffer().catch(() => undefined)
      await delay(RETRY_DELAY_MS)
    } catch (error) {
      lastError = error
      if (attempt >= maxAttempts) break
      await delay(RETRY_DELAY_MS)
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Unknown upstream error')
}

async function proxyScoutEdgeRequest(req: NextRequest, context: RouteContext): Promise<NextResponse> {
  const { path = [] } = await context.params
  const upstreamUrl = new URL(`${getUpstreamBaseUrl()}/${path.map(encodeURIComponent).join('/')}`)
  upstreamUrl.search = new URL(req.url).search

  try {
    const { response: upstreamResponse, attempts } = await fetchUpstreamWithRetry(req, upstreamUrl)

    const responseHeaders = new Headers()
    const contentType = upstreamResponse.headers.get('content-type')
    if (contentType) responseHeaders.set('content-type', contentType)
    responseHeaders.set(
      'cache-control',
      isCacheableMatchPrediction(req, path, upstreamResponse)
        ? 'public, s-maxage=300, stale-while-revalidate=3600, stale-if-error=3600'
        : 'no-store',
    )
    responseHeaders.set('x-scoutedge-upstream-attempts', String(attempts))

    return new NextResponse(upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers: responseHeaders,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown upstream error'
    return NextResponse.json(
      { error: 'ScoutEdge intelligence upstream unavailable', detail: message },
      { status: 502 },
    )
  }
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204 })
}

export const GET = proxyScoutEdgeRequest
export const POST = proxyScoutEdgeRequest
export const PUT = proxyScoutEdgeRequest
export const PATCH = proxyScoutEdgeRequest
export const DELETE = proxyScoutEdgeRequest

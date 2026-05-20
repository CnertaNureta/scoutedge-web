import { NextRequest, NextResponse } from 'next/server'

interface RouteContext {
  params: Promise<{ path?: string[] }>
}

const DEFAULT_UPSTREAM_BASE_URL = 'https://scoutedge-intelligence.fly.dev/api'
const BODYLESS_METHODS = new Set(['GET', 'HEAD'])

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

async function proxyScoutEdgeRequest(req: NextRequest, context: RouteContext): Promise<NextResponse> {
  const { path = [] } = await context.params
  const upstreamUrl = new URL(`${getUpstreamBaseUrl()}/${path.map(encodeURIComponent).join('/')}`)
  upstreamUrl.search = new URL(req.url).search

  try {
    const upstreamResponse = await fetch(upstreamUrl, {
      method: req.method,
      headers: getForwardHeaders(req),
      body: BODYLESS_METHODS.has(req.method) ? undefined : await req.arrayBuffer(),
      cache: 'no-store',
    })

    const responseHeaders = new Headers()
    const contentType = upstreamResponse.headers.get('content-type')
    if (contentType) responseHeaders.set('content-type', contentType)
    responseHeaders.set('cache-control', 'no-store')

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

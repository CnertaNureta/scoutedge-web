import { NextRequest, NextResponse } from 'next/server'
import type { FullPrediction } from '@/lib/prediction-bridge'

export const dynamic = 'force-dynamic'

const CONCURRENCY = 8
const PER_REQUEST_TIMEOUT_MS = 15_000
const GLOBAL_BUDGET_MS = 90_000
const MAX_IDS = 100
const PREDICTION_REVALIDATE_S = 1800

async function fetchPrediction(
  baseUrl: string,
  matchId: string,
  parentSignal: AbortSignal,
): Promise<FullPrediction | null> {
  const requestController = new AbortController()
  const onParentAbort = () => requestController.abort()
  parentSignal.addEventListener('abort', onParentAbort, { once: true })
  const timeout = setTimeout(() => requestController.abort(), PER_REQUEST_TIMEOUT_MS)
  try {
    const res = await fetch(
      `${baseUrl}/predict/match/${encodeURIComponent(matchId)}`,
      {
        signal: requestController.signal,
        next: {
          revalidate: PREDICTION_REVALIDATE_S,
          tags: [`prediction:${matchId}`],
        },
      },
    )
    if (!res.ok) return null
    return (await res.json()) as FullPrediction
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
    parentSignal.removeEventListener('abort', onParentAbort)
  }
}

async function withConcurrency<T>(
  items: string[],
  limit: number,
  fn: (item: string) => Promise<T>,
): Promise<T[]> {
  const results: T[] = new Array(items.length)
  let cursor = 0
  async function worker(): Promise<void> {
    while (true) {
      const i = cursor
      cursor += 1
      if (i >= items.length) return
      results[i] = await fn(items[i])
    }
  }
  const workerCount = Math.min(limit, items.length)
  await Promise.all(Array.from({ length: workerCount }, () => worker()))
  return results
}

export async function GET(request: NextRequest) {
  const baseUrl = process.env.NEXT_PUBLIC_SCOUTEDGE_API_URL
  if (!baseUrl) {
    return NextResponse.json({ predictions: {}, skipped: 'no_api_url' })
  }
  const { searchParams } = new URL(request.url)
  const idsParam = searchParams.getAll('id')
  if (idsParam.length === 0) {
    return NextResponse.json({ predictions: {} })
  }
  const ids = idsParam.slice(0, MAX_IDS)
  const controller = new AbortController()
  const budget = setTimeout(() => controller.abort(), GLOBAL_BUDGET_MS)
  try {
    const results = await withConcurrency(ids, CONCURRENCY, (id) =>
      fetchPrediction(baseUrl, id, controller.signal),
    )
    const predictions: Record<string, FullPrediction | null> = {}
    for (let i = 0; i < ids.length; i += 1) {
      predictions[ids[i]] = results[i]
    }
    return NextResponse.json({ predictions })
  } finally {
    clearTimeout(budget)
  }
}

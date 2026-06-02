import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render as rtlRender, screen, waitFor, act } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import enMessages from '../../../../messages/en.json'

function render(ui: Parameters<typeof rtlRender>[0], options?: Parameters<typeof rtlRender>[1]) {
  return rtlRender(
    <NextIntlClientProvider locale="en" messages={enMessages}>
      {ui}
    </NextIntlClientProvider>,
    options,
  )
}
import MatchAiPanel from '../MatchAiPanel'
import { BridgeError, type FullPrediction } from '@/lib/prediction-bridge'
import * as bridge from '@/lib/prediction-bridge'

const BASE_PREDICTION: FullPrediction = {
  match_id: 'match-001',
  final_probs: { home_win: 0.55, draw: 0.25, away_win: 0.2 },
  ml_probs: { home_win: 0.5, draw: 0.3, away_win: 0.2 },
  sb_probs: { home_win: 0.6, draw: 0.2, away_win: 0.2 },
  poly_probs: { home_win: 0.52, draw: 0.27, away_win: 0.21 },
  weights: { ml: 0.4, sb: 0.45, poly: 0.15 },
  diagnosis: null,
  synthesizer_raw: {},
  confidence: 'high',
  expected_margin: 1.2,
  risk_factor: null,
  rationale: 'Strong home form',
  flags: [],
  feature_generator_output: null,
  divergence_features: { consensus_flag: true, max_pairwise_kl: 0.01 },
  explanation_text: null,
}

let getPredSpy: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  getPredSpy = vi.spyOn(bridge, 'getMatchPrediction')
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('MatchAiPanel — server-prefetched (controlled) mode', () => {
  it('renders DivergenceCard immediately when prediction prop is supplied', () => {
    render(
      <MatchAiPanel
        matchId="match-001"
        userId="user-1"
        prediction={BASE_PREDICTION}
      />,
    )
    expect(screen.getByText('Three sources agree')).toBeInTheDocument()
    expect(getPredSpy).not.toHaveBeenCalled()
  })

  it('returns null when prediction prop is null', () => {
    const { container } = render(
      <MatchAiPanel matchId="match-001" userId="user-1" prediction={null} />,
    )
    expect(container.firstChild).toBeNull()
    expect(getPredSpy).not.toHaveBeenCalled()
  })

  it('renders skeleton while prefetchInFlight=true without calling the bridge', () => {
    render(
      <MatchAiPanel matchId="match-001" userId="user-1" prefetchInFlight />,
    )
    expect(
      screen.getByRole('status', { name: /loading ai prediction/i }),
    ).toBeInTheDocument()
    expect(getPredSpy).not.toHaveBeenCalled()
  })
})

describe('MatchAiPanel — self-driven (legacy) mode', () => {
  it('renders DivergenceCard once the prediction resolves (eager mode)', async () => {
    getPredSpy.mockResolvedValue(BASE_PREDICTION)

    render(<MatchAiPanel matchId="match-001" userId="user-1" lazy={false} />)

    expect(screen.getByRole('status')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText('Three sources agree')).toBeInTheDocument()
    })

    expect(getPredSpy).toHaveBeenCalledWith('match-001')
  })

  it('returns null when the bridge reports a 404 (match not in ML database)', async () => {
    getPredSpy.mockRejectedValue(new BridgeError('not found', 404))

    const { container } = render(
      <MatchAiPanel matchId="missing-id" userId="user-1" lazy={false} />,
    )

    await waitFor(() => {
      expect(container.firstChild).toBeNull()
    })
  })

  it('returns null when the service is degraded (5xx)', async () => {
    getPredSpy.mockRejectedValue(new BridgeError('server error', 503, true))

    const { container } = render(
      <MatchAiPanel matchId="match-001" userId="user-1" lazy={false} />,
    )

    await waitFor(() => {
      expect(container.firstChild).toBeNull()
    })
  })

  it('defers the fetch until the panel intersects when lazy=true', async () => {
    getPredSpy.mockResolvedValue(BASE_PREDICTION)

    let triggerObserver: ((entries: Partial<IntersectionObserverEntry>[]) => void) | null = null
    const observe = vi.fn()
    const disconnect = vi.fn()

    const OriginalIO = globalThis.IntersectionObserver
    class StubIO {
      constructor(cb: (entries: Partial<IntersectionObserverEntry>[]) => void) {
        triggerObserver = cb
      }
      observe = observe
      disconnect = disconnect
      unobserve = vi.fn()
      takeRecords = vi.fn(() => [])
      root: Element | null = null
      rootMargin = ''
      thresholds: ReadonlyArray<number> = []
    }
    ;(globalThis as { IntersectionObserver: unknown }).IntersectionObserver = StubIO

    try {
      render(<MatchAiPanel matchId="match-001" userId="user-1" />)

      expect(observe).toHaveBeenCalled()
      expect(getPredSpy).not.toHaveBeenCalled()

      await act(async () => {
        triggerObserver?.([{ isIntersecting: true }])
      })

      await waitFor(() => {
        expect(getPredSpy).toHaveBeenCalledWith('match-001')
      })
    } finally {
      ;(globalThis as { IntersectionObserver: unknown }).IntersectionObserver = OriginalIO
    }
  })
})

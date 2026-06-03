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

import DuelPanel from '../DuelPanel'
import { BridgeError, type DuelScorecardResponse } from '@/lib/prediction-bridge'
import * as bridge from '@/lib/prediction-bridge'

const BASE_SCORECARD: DuelScorecardResponse = {
  user_id: 'user-1',
  total_duels: 10,
  wins: 6,
  losses: 3,
  draws: 1,
  score: 18,
  recent: [
    { duel_id: 'd-1', outcome: 'home_win', correct: true, created_at: '2026-05-18T12:00:00Z' },
  ],
}

let getScorecardSpy: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  getScorecardSpy = vi.spyOn(bridge, 'getDuelScorecard')
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('DuelPanel', () => {
  it('renders the duel scorecard summary once it resolves (eager mode)', async () => {
    getScorecardSpy.mockResolvedValue(BASE_SCORECARD)

    render(<DuelPanel userId="user-1" lazy={false} />)

    expect(screen.getByRole('status')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByTestId('duel-scorecard-summary')).toBeInTheDocument()
    })

    expect(getScorecardSpy).toHaveBeenCalledWith('user-1')
    // Score, wins, losses present
    expect(screen.getByText('18')).toBeInTheDocument()
    expect(screen.getByText('6')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('returns null when the bridge reports a 404 (no duel record yet)', async () => {
    getScorecardSpy.mockRejectedValue(new BridgeError('not found', 404))

    const { container } = render(<DuelPanel userId="missing-user" lazy={false} />)

    await waitFor(() => {
      expect(container.firstChild).toBeNull()
    })
  })

  it('returns null when the service is degraded (5xx)', async () => {
    getScorecardSpy.mockRejectedValue(new BridgeError('server error', 503, true))

    const { container } = render(<DuelPanel userId="user-1" lazy={false} />)

    await waitFor(() => {
      expect(container.firstChild).toBeNull()
    })
  })

  it('defers the fetch until the panel intersects when lazy=true', async () => {
    getScorecardSpy.mockResolvedValue(BASE_SCORECARD)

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
      render(<DuelPanel userId="user-1" />)

      expect(observe).toHaveBeenCalled()
      expect(getScorecardSpy).not.toHaveBeenCalled()

      await act(async () => {
        triggerObserver?.([{ isIntersecting: true }])
      })

      await waitFor(() => {
        expect(getScorecardSpy).toHaveBeenCalledWith('user-1')
      })
    } finally {
      ;(globalThis as { IntersectionObserver: unknown }).IntersectionObserver = OriginalIO
    }
  })
})

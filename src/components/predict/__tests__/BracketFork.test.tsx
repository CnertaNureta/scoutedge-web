import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render as rtlRender, screen, waitFor, within } from '@testing-library/react'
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

import userEvent from '@testing-library/user-event'
import { BracketFork } from '../BracketFork'
import {
  BridgeError,
  type BaseBracketResponse,
  type BracketForkResponse,
} from '@/lib/prediction-bridge'

// ---------------------------------------------------------------------------
// Mock prediction-bridge
// ---------------------------------------------------------------------------

const mockGetBaseBracket = vi.fn()
const mockPostBracketFork = vi.fn()

vi.mock('@/lib/prediction-bridge', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/prediction-bridge')>()
  return {
    ...actual,
    getBaseBracket: (...args: Parameters<typeof actual.getBaseBracket>) =>
      mockGetBaseBracket(...args),
    postBracketFork: (...args: Parameters<typeof actual.postBracketFork>) =>
      mockPostBracketFork(...args),
  }
})

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function makeBaseBracket(): BaseBracketResponse {
  return {
    version: 'base-001',
    stages: {
      group: [
        { group: 'A', teams: ['USA', 'Mexico', 'Canada', 'Honduras'], predicted_top2: ['USA', 'Mexico'] },
        { group: 'B', teams: ['Brazil', 'Argentina', 'Chile', 'Bolivia'], predicted_top2: ['Brazil', 'Argentina'] },
        { group: 'C', teams: ['France', 'England', 'Netherlands', 'Wales'], predicted_top2: ['France', 'England'] },
        { group: 'D', teams: ['Germany', 'Spain', 'Portugal', 'Switzerland'], predicted_top2: ['Germany', 'Spain'] },
        { group: 'E', teams: ['Japan', 'South Korea', 'Australia', 'Iran'], predicted_top2: ['Japan', 'South Korea'] },
        { group: 'F', teams: ['Morocco', 'Senegal', 'Nigeria', 'Egypt'], predicted_top2: ['Morocco', 'Senegal'] },
        { group: 'G', teams: ['Colombia', 'Uruguay', 'Ecuador', 'Peru'], predicted_top2: ['Colombia', 'Uruguay'] },
        { group: 'H', teams: ['Belgium', 'Croatia', 'Poland', 'Serbia'], predicted_top2: ['Belgium', 'Croatia'] },
      ],
      r16: [
        { slot: 'R16-1', predicted_winner: 'USA', p_win: 0.6 },
        { slot: 'R16-2', predicted_winner: 'Brazil', p_win: 0.6 },
        { slot: 'R16-3', predicted_winner: 'France', p_win: 0.6 },
        { slot: 'R16-4', predicted_winner: 'Germany', p_win: 0.6 },
        { slot: 'R16-5', predicted_winner: 'Japan', p_win: 0.6 },
        { slot: 'R16-6', predicted_winner: 'Morocco', p_win: 0.6 },
        { slot: 'R16-7', predicted_winner: 'Colombia', p_win: 0.6 },
        { slot: 'R16-8', predicted_winner: 'Belgium', p_win: 0.6 },
      ],
      qf: [],
      sf: [],
      final: { predicted_winner: 'USA', p_win: 0.5 },
    },
  }
}

function makeFork(overrideHome: string = 'Argentina'): BracketForkResponse {
  return {
    id: 'fork-abc',
    user_id: 'user-1',
    share_url: '/bracket/fork-abc',
    created_at: '2026-01-02T00:00:00Z',
    bracket_data: {
      overrides: { 'r16:0': overrideHome },
      base_version: 'base-001',
    },
  }
}

const BASE = makeBaseBracket()

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

beforeEach(() => {
  vi.clearAllMocks()
  // Default: getBaseBracket resolves successfully
  mockGetBaseBracket.mockResolvedValue(BASE)
  mockPostBracketFork.mockResolvedValue({
    id: 'fork-xyz',
    user_id: 'user-1',
    share_url: '/bracket/fork-xyz',
    created_at: '2026-01-03T00:00:00Z',
  } satisfies BracketForkResponse)
})

// ---------------------------------------------------------------------------
// 1. Renders 8 groups + 8 R16 + 4 QF + 2 SF + 1 Final
// ---------------------------------------------------------------------------

describe('BracketFork — structure rendering', () => {
  it('renders all 8 group boxes', () => {
    render(<BracketFork userId="user-1" base={BASE} />)

    const groupLabels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
    for (const g of groupLabels) {
      expect(screen.getByLabelText(`Group ${g}`)).toBeInTheDocument()
    }
  })

  it('renders 8 R16 slots', () => {
    render(<BracketFork userId="user-1" base={BASE} />)

    // Each R16 slot has aria-label "Match: X vs Y"
    const r16Group = screen.getByLabelText('Round of 16')
    const r16Items = within(r16Group).getAllByRole('treeitem')
    expect(r16Items).toHaveLength(8)
  })

  it('renders 4 QF slots', () => {
    render(<BracketFork userId="user-1" base={BASE} />)

    const qfGroup = screen.getByLabelText('Quarter-finals')
    const qfItems = within(qfGroup).getAllByRole('treeitem')
    expect(qfItems).toHaveLength(4)
  })

  it('renders 2 SF slots', () => {
    render(<BracketFork userId="user-1" base={BASE} />)

    const sfGroup = screen.getByLabelText('Semi-finals')
    const sfItems = within(sfGroup).getAllByRole('treeitem')
    expect(sfItems).toHaveLength(2)
  })

  it('renders 1 Final slot', () => {
    render(<BracketFork userId="user-1" base={BASE} />)

    const finalGroup = screen.getByLabelText('Final match')
    const finalItems = within(finalGroup).getAllByRole('treeitem')
    expect(finalItems).toHaveLength(1)
  })

  it('renders the tournament bracket heading', () => {
    render(<BracketFork userId="user-1" base={BASE} />)
    expect(screen.getByRole('heading', { name: /WC 2026 Bracket/i })).toBeInTheDocument()
  })
})

// ---------------------------------------------------------------------------
// 2. "Fork from here" on R16 slot opens a picker with the 2 teams
// ---------------------------------------------------------------------------

describe('BracketFork — fork picker opens', () => {
  it('opens a picker showing both teams when "Fork from here" is clicked on a R16 slot', async () => {
    const user = userEvent.setup()
    render(<BracketFork userId="user-1" base={BASE} />)

    // First R16 match: USA vs Argentina
    const forkBtn = screen.getByLabelText('Fork from here: USA vs Argentina')
    await user.click(forkBtn)

    // Picker group should be visible with both team options
    const picker = screen.getByLabelText('Pick winner for USA vs Argentina')
    expect(picker).toBeInTheDocument()
    expect(within(picker).getByText('USA')).toBeInTheDocument()
    expect(within(picker).getByText('Argentina')).toBeInTheDocument()
  })

  it('closes picker when Cancel is clicked', async () => {
    const user = userEvent.setup()
    render(<BracketFork userId="user-1" base={BASE} />)

    const forkBtn = screen.getByLabelText('Fork from here: USA vs Argentina')
    await user.click(forkBtn)

    expect(screen.getByLabelText('Pick winner for USA vs Argentina')).toBeInTheDocument()

    const cancelBtn = screen.getByRole('button', { name: /cancel/i })
    await user.click(cancelBtn)

    expect(screen.queryByLabelText('Pick winner for USA vs Argentina')).not.toBeInTheDocument()
  })
})

// ---------------------------------------------------------------------------
// 3. Selecting alternate team updates the slot label
// ---------------------------------------------------------------------------

describe('BracketFork — selecting alternate team updates the winner label', () => {
  it('shows the chosen team as winner after selecting from picker', async () => {
    const user = userEvent.setup()
    render(<BracketFork userId="user-1" base={BASE} />)

    // Open picker on first R16 slot (USA vs Argentina; base winner = USA)
    const forkBtn = screen.getByLabelText('Fork from here: USA vs Argentina')
    await user.click(forkBtn)

    // Click on Argentina (the away team)
    const argentinaOption = screen.getByTestId('pick-r16:0-away')
    await user.click(argentinaOption)

    // The R16 slot should now show Argentina as predicted winner
    // (there may be multiple "Argentina" winners propagated downstream, so check >=1)
    await waitFor(() => {
      const argentinaWinners = screen.getAllByLabelText('Predicted winner: Argentina')
      expect(argentinaWinners.length).toBeGreaterThanOrEqual(1)
      // The first match (r16:0) slot shows Argentina with override class
      expect(argentinaWinners[0]).toHaveClass('bf-slot-winner--override')
    })
  })
})

// ---------------------------------------------------------------------------
// 4. Override on R16 propagates into QF (local re-render)
// ---------------------------------------------------------------------------

describe('BracketFork — override propagates downstream', () => {
  it('updates QF slot teams when R16 winner is overridden', async () => {
    const user = userEvent.setup()
    render(<BracketFork userId="user-1" base={BASE} />)

    // Default: r16:0 winner = USA, so QF slot 0 home = USA
    // We override r16:0 to Argentina
    const forkBtn = screen.getByLabelText('Fork from here: USA vs Argentina')
    await user.click(forkBtn)

    const argentinaOption = screen.getByTestId('pick-r16:0-away')
    await user.click(argentinaOption)

    // QF slot 0 should now show Argentina as a participant (home team)
    await waitFor(() => {
      // QF 0: winner[0] vs winner[1]
      // After override, winner[0] = Argentina; winner[1] = Brazil (r16:1 default)
      const qfGroup = screen.getByLabelText('Quarter-finals')
      const qfSlot0 = within(qfGroup).getByLabelText(/Match: Argentina vs Brazil/i)
      expect(qfSlot0).toBeInTheDocument()
    })
  })
})

// ---------------------------------------------------------------------------
// 5. "Save fork" calls postBracketFork with non-empty overrides → receives id
// ---------------------------------------------------------------------------

describe('BracketFork — Save fork', () => {
  it('calls postBracketFork with overrides and displays the fork id area', async () => {
    const user = userEvent.setup()
    const onForkCreated = vi.fn()
    render(<BracketFork userId="user-1" base={BASE} onForkCreated={onForkCreated} />)

    // Make an override first (Save is disabled without overrides)
    const forkBtn = screen.getByLabelText('Fork from here: USA vs Argentina')
    await user.click(forkBtn)
    await user.click(screen.getByTestId('pick-r16:0-away'))

    // Save fork
    const saveBtn = screen.getByRole('button', { name: /save your bracket fork/i })
    expect(saveBtn).not.toBeDisabled()
    await user.click(saveBtn)

    await waitFor(() => {
      expect(mockPostBracketFork).toHaveBeenCalledTimes(1)
      const callArg = mockPostBracketFork.mock.calls[0][0]
      expect(callArg.user_id).toBe('user-1')
      expect(callArg.bracket_data.overrides).toMatchObject({ 'r16:0': 'Argentina' })
      expect(callArg.bracket_data.base_version).toBe('base-001')
    })

    // Share button appears after save
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /share your bracket fork/i })).toBeInTheDocument()
    })

    expect(onForkCreated).toHaveBeenCalledTimes(1)
    expect(onForkCreated.mock.calls[0][0].id).toBe('fork-xyz')
  })

  it('Save fork button is disabled when there are no overrides', () => {
    render(<BracketFork userId="user-1" base={BASE} />)
    const saveBtn = screen.getByRole('button', { name: /save your bracket fork/i })
    expect(saveBtn).toBeDisabled()
  })
})

// ---------------------------------------------------------------------------
// 6. Failure on Save shows inline error
// ---------------------------------------------------------------------------

describe('BracketFork — Save error handling', () => {
  it('shows an inline error message when postBracketFork rejects', async () => {
    mockPostBracketFork.mockRejectedValue(new Error('Network error'))

    const user = userEvent.setup()
    render(<BracketFork userId="user-1" base={BASE} />)

    // Make override
    await user.click(screen.getByLabelText('Fork from here: USA vs Argentina'))
    await user.click(screen.getByTestId('pick-r16:0-away'))

    // Attempt save
    await user.click(screen.getByRole('button', { name: /save your bracket fork/i }))

    await waitFor(() => {
      const errorEl = screen.getByRole('alert')
      expect(errorEl).toBeInTheDocument()
      expect(errorEl).toHaveTextContent(/Network error/i)
    })
  })
})

// ---------------------------------------------------------------------------
// 7. When initialFork is provided, tree hydrates from fork overrides
// ---------------------------------------------------------------------------

describe('BracketFork — initialFork hydration', () => {
  it('shows Argentina as R16 winner when initialFork overrides r16:0 to Argentina', async () => {
    const fork = makeFork('Argentina')
    render(<BracketFork userId="user-1" base={BASE} initialFork={fork} />)

    await waitFor(() => {
      // At least one slot shows Argentina as the winner (may propagate downstream)
      const winners = screen.getAllByLabelText('Predicted winner: Argentina')
      expect(winners.length).toBeGreaterThanOrEqual(1)
      // The overridden r16:0 slot should have the override styling
      const overriddenWinner = winners.find((el) =>
        el.classList.contains('bf-slot-winner--override'),
      )
      expect(overriddenWinner).toBeDefined()
    })
  })

  it('renders the Share button when initialFork is provided', () => {
    const fork = makeFork('Argentina')
    render(<BracketFork userId="user-1" base={BASE} initialFork={fork} />)

    expect(
      screen.getByRole('button', { name: /share your bracket fork/i }),
    ).toBeInTheDocument()
  })

  it('renders fork count and does not rewrite absolute share URLs', () => {
    const fork = {
      ...makeFork('Argentina'),
      fork_count: 7,
      share_url: 'https://share.example/bracket/fork-abc',
    }
    render(<BracketFork userId="user-1" base={BASE} initialFork={fork} />)

    expect(screen.getByLabelText('Fork count')).toHaveTextContent('7')
    expect(screen.getByText('https://share.example/bracket/fork-abc')).toBeInTheDocument()
  })

  it('renders relative share URLs as stable paths', () => {
    const fork = makeFork('Argentina')
    render(<BracketFork userId="user-1" base={BASE} initialFork={fork} />)

    expect(screen.getByText('/bracket/fork-abc')).toBeInTheDocument()
  })
})

// ---------------------------------------------------------------------------
// 8. Loading state (no base prop, fetch in flight)
// ---------------------------------------------------------------------------

describe('BracketFork — loading state', () => {
  it('shows a loading indicator while fetching the base bracket', async () => {
    // Never resolve during this test
    mockGetBaseBracket.mockImplementation(() => new Promise(() => {}))

    render(<BracketFork userId="user-1" />)

    expect(screen.getByRole('status', { name: /loading bracket/i })).toBeInTheDocument()
  })

  it('renders the tree after the fetch resolves', async () => {
    render(<BracketFork userId="user-1" />)

    await waitFor(() => {
      expect(screen.getByLabelText('Group A')).toBeInTheDocument()
    })
  })
})

// ---------------------------------------------------------------------------
// 9. Interaction coverage: override badge, save payload shape, picker on
//    downstream rounds, in-flight idempotency, BridgeError surfacing, share
//    clipboard fallback, parent-fork chain, load error.
// ---------------------------------------------------------------------------

describe('BracketFork — override badge in header', () => {
  it('renders the override count badge after the first override and updates the count', async () => {
    const user = userEvent.setup()
    render(<BracketFork userId="user-1" base={BASE} />)

    // No badge before any override
    expect(screen.queryByLabelText(/overrides active/i)).not.toBeInTheDocument()

    await user.click(screen.getByLabelText('Fork from here: USA vs Argentina'))
    await user.click(screen.getByTestId('pick-r16:0-away'))

    await waitFor(() => {
      expect(screen.getByLabelText('1 overrides active')).toHaveTextContent('1 override')
    })

    // A second override bumps the count
    await user.click(screen.getByLabelText('Fork from here: France vs Spain'))
    await user.click(screen.getByTestId('pick-r16:2-away'))

    await waitFor(() => {
      expect(screen.getByLabelText('2 overrides active')).toHaveTextContent('2 overrides')
    })
  })
})

describe('BracketFork — save payload shape', () => {
  it('sends derived rounds snapshot (r16/qf/sf/final winners) and forked_at_match_id', async () => {
    const user = userEvent.setup()
    render(<BracketFork userId="user-1" base={BASE} />)

    await user.click(screen.getByLabelText('Fork from here: USA vs Argentina'))
    await user.click(screen.getByTestId('pick-r16:0-away'))

    await user.click(screen.getByRole('button', { name: /save your bracket fork/i }))

    await waitFor(() => {
      expect(mockPostBracketFork).toHaveBeenCalledTimes(1)
    })

    const callArg = mockPostBracketFork.mock.calls[0][0]
    // user_id and parent_fork_id (null on first save)
    expect(callArg.user_id).toBe('user-1')
    expect(callArg.parent_fork_id).toBeNull()
    // forked_at_match_id is null after the picker closes on pick
    expect(callArg.forked_at_match_id).toBeNull()

    const rounds = callArg.bracket_data.rounds
    expect(rounds.r16).toHaveLength(8)
    expect(rounds.qf).toHaveLength(4)
    expect(rounds.sf).toHaveLength(2)
    // R16 slot 0 winner reflects the override
    expect(rounds.r16[0]).toMatchObject({ path: 'r16:0', winner: 'Argentina' })
    // Final slot exists with a winner field
    expect(rounds.final).toMatchObject({ path: 'final:0' })
    expect(typeof rounds.final.winner).toBe('string')
  })
})

describe('BracketFork — picker on downstream rounds', () => {
  it('opens a picker on a QF slot and applies the override', async () => {
    const user = userEvent.setup()
    render(<BracketFork userId="user-1" base={BASE} />)

    // Default QF[0] = USA vs Brazil (r16:0=USA, r16:1=Brazil)
    const qfGroup = screen.getByLabelText('Quarter-finals')
    const qfForkBtn = within(qfGroup).getByLabelText('Fork from here: USA vs Brazil')
    await user.click(qfForkBtn)

    const picker = screen.getByLabelText('Pick winner for USA vs Brazil')
    expect(picker).toBeInTheDocument()

    await user.click(screen.getByTestId('pick-qf:0-away'))

    await waitFor(() => {
      const winners = screen.getAllByLabelText('Predicted winner: Brazil')
      // At least one Brazil winner with override class (qf:0 itself)
      const overridden = winners.find((el) =>
        el.classList.contains('bf-slot-winner--override'),
      )
      expect(overridden).toBeDefined()
    })
  })

  it('toggling the same fork button twice closes the picker', async () => {
    const user = userEvent.setup()
    render(<BracketFork userId="user-1" base={BASE} />)

    const forkBtn = screen.getByLabelText('Fork from here: USA vs Argentina')
    await user.click(forkBtn)
    expect(screen.getByLabelText('Pick winner for USA vs Argentina')).toBeInTheDocument()

    await user.click(forkBtn)
    expect(screen.queryByLabelText('Pick winner for USA vs Argentina')).not.toBeInTheDocument()
  })
})

describe('BracketFork — in-flight save idempotency', () => {
  it('does not fire a second postBracketFork while one is in flight', async () => {
    let resolveSave: (value: BracketForkResponse) => void = () => {}
    mockPostBracketFork.mockImplementation(
      () =>
        new Promise<BracketForkResponse>((resolve) => {
          resolveSave = resolve
        }),
    )

    const user = userEvent.setup()
    render(<BracketFork userId="user-1" base={BASE} />)

    await user.click(screen.getByLabelText('Fork from here: USA vs Argentina'))
    await user.click(screen.getByTestId('pick-r16:0-away'))

    const saveBtn = screen.getByRole('button', { name: /save your bracket fork/i })
    await user.click(saveBtn)

    // Button is now busy & disabled — a second click must be a no-op
    await waitFor(() => {
      expect(saveBtn).toBeDisabled()
      expect(saveBtn).toHaveAttribute('aria-busy', 'true')
    })

    await user.click(saveBtn)
    await user.click(saveBtn)

    expect(mockPostBracketFork).toHaveBeenCalledTimes(1)

    // Resolve so the test cleans up cleanly
    resolveSave({
      id: 'fork-late',
      user_id: 'user-1',
      share_url: '/bracket/fork-late',
    } satisfies BracketForkResponse)
    await waitFor(() => {
      expect(saveBtn).not.toBeDisabled()
    })
  })
})

describe('BracketFork — BridgeError surfacing', () => {
  it('surfaces the message from a retryable BridgeError(500, true)', async () => {
    mockPostBracketFork.mockRejectedValue(
      new BridgeError('Upstream server is busy', 500, true),
    )

    const user = userEvent.setup()
    render(<BracketFork userId="user-1" base={BASE} />)

    await user.click(screen.getByLabelText('Fork from here: USA vs Argentina'))
    await user.click(screen.getByTestId('pick-r16:0-away'))
    await user.click(screen.getByRole('button', { name: /save your bracket fork/i }))

    await waitFor(() => {
      const alert = screen.getByRole('alert')
      expect(alert).toHaveTextContent(/Upstream server is busy/i)
    })
  })

  it('shows the load-error alert when getBaseBracket rejects', async () => {
    mockGetBaseBracket.mockRejectedValue(new Error('Cannot reach bracket service'))

    render(<BracketFork userId="user-1" />)

    await waitFor(() => {
      const alert = screen.getByRole('alert')
      expect(alert).toHaveTextContent(/Cannot reach bracket service/i)
    })
    // The tree should not render in this state
    expect(screen.queryByLabelText('Group A')).not.toBeInTheDocument()
  })
})

describe('BracketFork — share clipboard fallback', () => {
  it('writes the resolved share URL to navigator.clipboard when navigator.share is unavailable', async () => {
    // Remove any pre-existing navigator.share so the clipboard branch is taken.
    delete (global.navigator as { share?: unknown }).share

    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(global.navigator, 'clipboard', {
      configurable: true,
      writable: true,
      value: { writeText },
    })

    const fork: BracketForkResponse = {
      id: 'fork-share',
      user_id: 'user-1',
      share_url: '/bracket/fork-share',
    }
    render(<BracketFork userId="user-1" base={BASE} initialFork={fork} />)

    // fireEvent (instead of userEvent.click) keeps user-event's own clipboard
    // polyfill from shadowing the stub we just installed.
    const { fireEvent } = await import('@testing-library/react')
    fireEvent.click(screen.getByRole('button', { name: /share your bracket fork/i }))

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1)
    })
    const url = writeText.mock.calls[0][0] as string
    // Resolved to an absolute URL using window.location.origin
    expect(url).toMatch(/^https?:\/\/[^/]+\/bracket\/fork-share$/)
  })
})

describe('BracketFork — parent-fork chain on save', () => {
  it('passes the previous fork id as parent_fork_id when saving again after an initial fork', async () => {
    const user = userEvent.setup()
    const fork: BracketForkResponse = {
      id: 'fork-parent',
      user_id: 'user-1',
      share_url: '/bracket/fork-parent',
      bracket_data: {
        overrides: { 'r16:0': 'Argentina' },
        base_version: 'base-001',
      },
    }
    render(<BracketFork userId="user-1" base={BASE} initialFork={fork} />)

    // Add another override on top of the hydrated fork
    await waitFor(() => {
      // initialFork hydration completes — the existing override is visible
      const winners = screen.getAllByLabelText('Predicted winner: Argentina')
      expect(winners.length).toBeGreaterThanOrEqual(1)
    })

    await user.click(screen.getByLabelText('Fork from here: France vs Spain'))
    await user.click(screen.getByTestId('pick-r16:2-away'))

    await user.click(screen.getByRole('button', { name: /save your bracket fork/i }))

    await waitFor(() => {
      expect(mockPostBracketFork).toHaveBeenCalledTimes(1)
    })

    const callArg = mockPostBracketFork.mock.calls[0][0]
    expect(callArg.parent_fork_id).toBe('fork-parent')
    expect(callArg.bracket_data.overrides).toMatchObject({
      'r16:0': 'Argentina',
      'r16:2': 'Spain',
    })
  })
})

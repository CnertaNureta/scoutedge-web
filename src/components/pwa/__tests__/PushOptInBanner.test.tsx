import { act, fireEvent, render as rtlRender, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import enMessages from '../../../../messages/en.json'

function render(ui: Parameters<typeof rtlRender>[0], options?: Parameters<typeof rtlRender>[1]) {
  const wrap = (u: Parameters<typeof rtlRender>[0]) => (
    <NextIntlClientProvider locale="en" messages={enMessages}>
      {u}
    </NextIntlClientProvider>
  )
  const result = rtlRender(wrap(ui), options)
  const origRerender = result.rerender
  return { ...result, rerender: (u: Parameters<typeof rtlRender>[0]) => origRerender(wrap(u)) }
}

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PushOptInBanner from '../PushOptInBanner'

const hookMock = vi.hoisted(() => ({
  pathname: '/en',
  subscribe: vi.fn(),
  state: {
    isSupported: true,
    permission: 'default',
    isSubscribed: false,
    loading: false,
    error: null as string | null,
  },
}))

vi.mock('next/navigation', () => ({
  usePathname: () => hookMock.pathname,
}))

vi.mock('@/hooks/usePushNotifications', () => ({
  usePushNotifications: () => ({
    ...hookMock.state,
    subscribe: hookMock.subscribe,
  }),
}))

function installLocalStorageMock() {
  const store = new Map<string, string>()
  const storage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
    clear: () => store.clear(),
  }
  Object.defineProperty(globalThis, 'localStorage', {
    value: storage,
    configurable: true,
  })
}

describe('PushOptInBanner', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    hookMock.pathname = '/en'
    hookMock.subscribe.mockResolvedValue(undefined)
    hookMock.state.isSupported = true
    hookMock.state.permission = 'default'
    hookMock.state.isSubscribed = false
    hookMock.state.loading = false
    hookMock.state.error = null
    installLocalStorageMock()
    localStorage.clear()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('keeps the banner open when subscribe returns without creating a subscription', async () => {
    render(<PushOptInBanner />)

    act(() => {
      vi.advanceTimersByTime(25_000)
    })

    expect(screen.getByRole('dialog', { name: /enable kickoff notifications/i })).toBeInTheDocument()

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /enable/i }))
    })

    expect(hookMock.subscribe).toHaveBeenCalledWith({
      match_reminder: true,
      daily_brief: true,
      breaking_news: true,
    })
    expect(screen.getByRole('dialog', { name: /enable kickoff notifications/i })).toBeInTheDocument()
  })

  it('hides after the hook reports a successful subscription', async () => {
    const { rerender } = render(<PushOptInBanner />)

    act(() => {
      vi.advanceTimersByTime(25_000)
    })

    expect(screen.getByRole('dialog', { name: /enable kickoff notifications/i })).toBeInTheDocument()

    hookMock.state.isSubscribed = true
    act(() => {
      rerender(<PushOptInBanner />)
    })

    expect(screen.queryByRole('dialog', { name: /enable kickoff notifications/i })).not.toBeInTheDocument()
  })
})

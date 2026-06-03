import { act, fireEvent, render as rtlRender, screen } from '@testing-library/react'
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

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ExitIntentPopup from '../ExitIntentPopup'

const navigationMock = vi.hoisted(() => ({
  pathname: '/en',
}))

vi.mock('next/navigation', () => ({
  usePathname: () => navigationMock.pathname,
}))

vi.mock('../NewsletterSignup', () => ({
  default: () => <div>Newsletter form</div>,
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

describe('ExitIntentPopup', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    navigationMock.pathname = '/en'
    installLocalStorageMock()
    localStorage.clear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('does not reopen during the same session after dismissal', () => {
    render(<ExitIntentPopup />)

    act(() => {
      vi.advanceTimersByTime(8_000)
    })

    act(() => {
      fireEvent.mouseOut(document, { clientY: 0 })
    })

    expect(screen.getByRole('dialog')).toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('Close newsletter popup'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    act(() => {
      fireEvent.mouseOut(document, { clientY: 0 })
      vi.advanceTimersByTime(45_000)
    })

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

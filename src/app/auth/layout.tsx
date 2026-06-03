import { NextIntlClientProvider } from 'next-intl'
import { Providers } from '../providers'
import enMessages from '../../../messages/en.json'
import { pickClientMessages } from '@/i18n/client-namespaces'

// Auth pages live outside the [locale] segment, so they have no
// NextIntlClientProvider from the localized layout. They are English-only by
// routing; provide the en client messages here so their useTranslations() calls
// resolve at build/runtime (otherwise prerender throws).
const authClientMessages = pickClientMessages(enMessages as unknown as Record<string, unknown>)

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
    <NextIntlClientProvider locale="en" messages={authClientMessages}>
    <div className="relative min-h-[calc(100vh-72px)] w-full overflow-hidden">
      {/* Deep background matching site theme */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#040812] via-background to-[#060a18]" />

      {/* Ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse at 20% 50%, rgba(160,212,148,0.06) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 30%, rgba(96,165,250,0.04) 0%, transparent 40%)
          `,
        }}
      />

      {/* Grass texture */}
      <div className="absolute inset-0 grass-texture opacity-[0.03] pointer-events-none" />

      {/* Scanlines */}
      <div className="absolute inset-0 scanline-overlay pointer-events-none opacity-20" />

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
    </NextIntlClientProvider>
    </Providers>
  )
}

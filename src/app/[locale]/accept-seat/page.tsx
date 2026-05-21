import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { Suspense } from 'react'
import AcceptSeatClient from './AcceptSeatClient'

type Props = { params: Promise<{ locale: string }> }

export const metadata: Metadata = {
  title: 'Accept Seat Invite — KickOracle',
  description: 'Accept your Scout Pass seat invitation.',
  robots: { index: false, follow: false },
}

export default async function AcceptSeatPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  return (
    <Suspense
      fallback={
        <main className="max-w-md mx-auto px-4 py-24" data-testid="accept-seat-page">
          <div className="h-48 rounded-2xl bg-white/[0.03] animate-pulse" />
        </main>
      }
    >
      <AcceptSeatClient />
    </Suspense>
  )
}

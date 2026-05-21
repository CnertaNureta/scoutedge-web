import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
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
  return <AcceptSeatClient />
}

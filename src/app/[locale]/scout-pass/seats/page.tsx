import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import SeatManagementClient from './SeatManagementClient'

type Props = { params: Promise<{ locale: string }> }

export const metadata: Metadata = {
  title: 'Manage Seats — Scout Pass',
  description: 'Invite and manage seats on your Scout Pass Studio or Syndicate plan.',
  robots: { index: false, follow: true },
}

export default async function ScoutPassSeatsPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  return <SeatManagementClient />
}

import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import ScoutPassDashboard from './ScoutPassDashboard'

type Props = { params: Promise<{ locale: string }> }

// Authenticated dashboard — should never appear in SERPs.
export const metadata: Metadata = {
  title: 'Scout Pass — KickOracle',
  description:
    'Live edge engine, in-play alerts, and odds-tracking ROI for Scout Pass members.',
  robots: { index: false, follow: true },
}

export default async function ScoutPassPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  return <ScoutPassDashboard locale={locale} />
}

import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { notFound } from 'next/navigation'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import SectionHeader from '@/components/ui/SectionHeader'
import AffiliateSlot from '@/components/monetization/AffiliateSlot'
import { getAllCities, getCityBySlug } from '@/data/cities-data'
import { buildOGMeta, breadcrumbJsonLd } from '@/lib/og-utils'
import { buildAlternates } from '@/lib/seo/build-alternates'

export const revalidate = 3600

interface CostsPageProps {
  params: Promise<{ locale: string; city: string }>
}

export async function generateMetadata({ params }: CostsPageProps): Promise<Metadata> {
  const { locale, city: slug } = await params
  const city = getCityBySlug(slug)
  if (!city) return {}

  const t = await getTranslations({ locale, namespace: 'cityCostsPage' })
  const title = t('metaTitle', { city: city.name })
  const description = t('metaDescription', {
    city: city.name,
    budgetRange: city.accommodation.budgetRange,
  })
  const alternates = buildAlternates(locale, `/cities/${slug}/costs`)

  return {
    title,
    description,
    alternates,
    ...buildOGMeta({ title, description, url: alternates.canonical, locale }),
  }
}

function parseMinUsd(range: string): number {
  const match = range.match(/\$(\d+)/)
  return match ? Number.parseInt(match[1], 10) : 0
}

function fmt(n: number, locale: string): string {
  return n.toLocaleString(locale, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
}

export default async function CityCostsPage({ params }: CostsPageProps) {
  const { locale, city: slug } = await params
  const city = getCityBySlug(slug)
  if (!city) notFound()

  const t = await getTranslations('cityCostsPage')

  const hotelBudget = parseMinUsd(city.accommodation.budgetRange)
  const hotelMid = parseMinUsd(city.accommodation.midRange)
  const hotelLux = parseMinUsd(city.accommodation.luxury)

  const foodPerDay = { budget: 40, moderate: 70, expensive: 120 }[city.food.priceLevel]
  const transportPerDay = city.food.priceLevel === 'expensive' ? 35 : 20
  const airportTransfer = city.food.priceLevel === 'expensive' ? 80 : 40

  const NIGHTS = 7
  const breakdown = [
    { label: t('rowHotel', { count: NIGHTS }), budget: hotelBudget * NIGHTS, mid: hotelMid * NIGHTS, lux: hotelLux * NIGHTS },
    { label: t('rowFood', { count: NIGHTS }), budget: foodPerDay * NIGHTS, mid: foodPerDay * 1.8 * NIGHTS, lux: foodPerDay * 3.5 * NIGHTS },
    { label: t('rowTransport', { count: NIGHTS }), budget: transportPerDay * NIGHTS, mid: transportPerDay * 1.5 * NIGHTS, lux: transportPerDay * 2.5 * NIGHTS },
    { label: t('rowAirportTransfer'), budget: airportTransfer, mid: airportTransfer * 1.5, lux: airportTransfer * 3 },
  ]

  const totals = breakdown.reduce(
    (acc, row) => ({ budget: acc.budget + row.budget, mid: acc.mid + row.mid, lux: acc.lux + row.lux }),
    { budget: 0, mid: 0, lux: 0 },
  )

  const cheaperCities = getAllCities()
    .filter((c) => c.slug !== city.slug && c.accommodation.avgNightlyUsd < city.accommodation.avgNightlyUsd)
    .sort((a, b) => a.accommodation.avgNightlyUsd - b.accommodation.avgNightlyUsd)
    .slice(0, 3)

  const breadcrumbs = breadcrumbJsonLd([
    { name: t('breadcrumbHome'), url: 'https://kickoracle.com' },
    { name: t('breadcrumbCities'), url: 'https://kickoracle.com/cities' },
    { name: city.name, url: `https://kickoracle.com/cities/${slug}` },
    { name: t('breadcrumbTripCosts'), url: `https://kickoracle.com/cities/${slug}/costs` },
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />

      <section className="relative py-20 md:py-28 px-6 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="relative z-10 max-w-[1100px] mx-auto text-center">
          <Badge variant="tertiary" size="md">{t('badge')}</Badge>
          <h1 className="font-headline text-4xl md:text-7xl tracking-wide uppercase mt-4 mb-3">
            {city.name} <span className="gradient-text">{t('costsHeadline')}</span>
          </h1>
          <p className="text-on-surface-variant text-lg">{t('heroSubtitle')}</p>
        </div>
      </section>

      {/* Tier quick cards */}
      <section className="max-w-[1100px] mx-auto px-6 -mt-4 mb-12 relative z-20">
        <div className="grid grid-cols-3 gap-4">
          <GlassCard className="p-5 text-center">
            <Badge variant="primary" size="sm">{t('budget')}</Badge>
            <p className="font-mono text-3xl md:text-4xl text-primary mt-3">${hotelBudget}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('hotelPerNight')}</p>
          </GlassCard>
          <GlassCard className="p-5 text-center">
            <Badge variant="tertiary" size="sm">{t('midRange')}</Badge>
            <p className="font-mono text-3xl md:text-4xl text-tertiary mt-3">${hotelMid}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('hotelPerNight')}</p>
          </GlassCard>
          <GlassCard className="p-5 text-center">
            <Badge variant="secondary" size="sm">{t('luxury')}</Badge>
            <p className="font-mono text-3xl md:text-4xl text-secondary mt-3">${hotelLux}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('hotelPerNight')}</p>
          </GlassCard>
        </div>
      </section>

      {/* 7-night cost table */}
      <section className="max-w-[1100px] mx-auto px-6 mb-16">
        <SectionHeader className="mb-6">{t('estimateTitle')}</SectionHeader>
        <GlassCard className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-white/[0.03] border-b border-white/10">
                <tr>
                  <th className="px-4 py-3 text-left font-label uppercase tracking-widest text-xs text-on-surface-variant">{t('item')}</th>
                  <th className="px-4 py-3 text-right font-label uppercase tracking-widest text-xs text-primary">{t('budgetCol')}</th>
                  <th className="px-4 py-3 text-right font-label uppercase tracking-widest text-xs text-tertiary">{t('midCol')}</th>
                  <th className="px-4 py-3 text-right font-label uppercase tracking-widest text-xs text-secondary">{t('luxuryCol')}</th>
                </tr>
              </thead>
              <tbody>
                {breakdown.map((row) => (
                  <tr key={row.label} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
                    <td className="px-4 py-3 text-on-surface">{row.label}</td>
                    <td className="px-4 py-3 text-right font-mono text-primary">{fmt(row.budget, locale)}</td>
                    <td className="px-4 py-3 text-right font-mono text-tertiary">{fmt(row.mid, locale)}</td>
                    <td className="px-4 py-3 text-right font-mono text-secondary">{fmt(row.lux, locale)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-white/20 bg-white/[0.03]">
                  <td className="px-4 py-3 font-bold text-on-surface">{t('totalExcl')}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-primary">{fmt(totals.budget, locale)}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-tertiary">{fmt(totals.mid, locale)}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-secondary">{fmt(totals.lux, locale)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </GlassCard>
      </section>

      {/* Affiliate: hotels */}
      <section className="max-w-[1100px] mx-auto px-6 mb-16">
        <AffiliateSlot id="hotel" placement="city-costs" context={city.slug} />
      </section>

      {/* Cheaper alternatives */}
      {cheaperCities.length > 0 && (
        <section className="max-w-[1100px] mx-auto px-6 mb-16">
          <SectionHeader className="mb-6">{t('cheaperAlternatives')}</SectionHeader>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {cheaperCities.map((c) => (
              <Link key={c.slug} href={`/cities/${c.slug}/costs`} className="group">
                <GlassCard className="p-5" hover>
                  <h3 className="font-headline text-base uppercase tracking-tight group-hover:text-primary transition-colors">{c.name}</h3>
                  <p className="font-mono text-lg text-primary mt-2">{t('avgPerNight', { amount: c.accommodation.avgNightlyUsd })}</p>
                  <p className="text-xs text-on-surface-variant mt-1">{c.accommodation.midRange}</p>
                </GlassCard>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Sub-nav */}
      <section className="max-w-[1100px] mx-auto px-6 pb-20">
        <div className="flex flex-wrap gap-3 justify-center">
          <Link href={`/cities/${city.slug}`} className="border border-white/20 px-5 py-2 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:bg-white/5 transition-colors">{t('navCityOverview')}</Link>
          <Link href={`/cities/${city.slug}/food`} className="border border-white/20 px-5 py-2 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:bg-white/5 transition-colors">{t('navFood')}</Link>
          <Link href={`/cities/${city.slug}/stadium`} className="border border-white/20 px-5 py-2 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:bg-white/5 transition-colors">{t('navStadium')}</Link>
          <Link href={`/cities/${city.slug}/transport`} className="border border-white/20 px-5 py-2 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:bg-white/5 transition-colors">{t('navTransport')}</Link>
        </div>
      </section>
    </>
  )
}

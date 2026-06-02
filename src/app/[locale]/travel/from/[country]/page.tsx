import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { notFound } from 'next/navigation'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import SectionHeader from '@/components/ui/SectionHeader'
import AffiliateSlot from '@/components/monetization/AffiliateSlot'
import { getOriginCountry } from '@/data/travel-data'
import { getCityBySlug } from '@/data/cities-data'
import { buildOGMeta, breadcrumbJsonLd } from '@/lib/og-utils'
import { buildAlternates } from '@/lib/seo/build-alternates'

export const revalidate = 86400

interface TravelFromCountryPageProps {
  params: Promise<{ locale: string; country: string }>
}

export async function generateMetadata({ params }: TravelFromCountryPageProps): Promise<Metadata> {
  const { locale, country: slug } = await params
  const origin = getOriginCountry(slug)
  if (!origin) return {}

  const t = await getTranslations({ locale, namespace: 'travelFromPage' })
  const title = t('metaTitle', { name: origin.name })
  const description = t('metaDescription', { name: origin.name })
  const alternates = buildAlternates(locale, `/travel/from/${slug}`)

  return {
    title,
    description,
    alternates,
    ...buildOGMeta({ title, description, url: alternates.canonical, locale }),
  }
}

export default async function TravelFromCountryPage({ params }: TravelFromCountryPageProps) {
  const { country: slug } = await params
  const origin = getOriginCountry(slug)
  if (!origin) notFound()

  const t = await getTranslations('travelFromPage')

  const cheapestNearestCity = origin.nearestCities
    .map((s) => getCityBySlug(s))
    .filter(Boolean)
    .sort((a, b) => (a!.accommodation.avgNightlyUsd - b!.accommodation.avgNightlyUsd))[0]

  const estimatedTotal = {
    budget: origin.flightCostBudget + 7 * 80 + 7 * 35,
    mid: origin.flightCostMidRange + 7 * 180 + 7 * 60,
    luxury: origin.flightCostLuxury + 7 * 450 + 7 * 150,
  }

  const breadcrumbs = breadcrumbJsonLd([
    { name: 'Home', url: 'https://kickoracle.com' },
    { name: 'Travel', url: 'https://kickoracle.com/travel' },
    { name: `From ${origin.name}`, url: `https://kickoracle.com/travel/from/${slug}` },
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />

      <section className="relative py-20 md:py-32 px-6 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="relative z-10 max-w-[1100px] mx-auto text-center">
          <Badge variant="tertiary" size="md">{t('heroBadge', { region: origin.region })}</Badge>
          <p className="text-5xl md:text-6xl mt-4 mb-2">{origin.flag}</p>
          <h1 className="font-headline text-4xl md:text-7xl tracking-wide uppercase mb-4">
            {t('heroTitlePrefix')} <span className="gradient-text">{origin.name}</span>
          </h1>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto">
            {t('heroSubtitle', { name: origin.name })}
          </p>
        </div>
      </section>

      {/* 7-night estimate */}
      <section className="max-w-[1100px] mx-auto px-6 -mt-4 mb-16 relative z-20">
        <SectionHeader className="mb-6">{t('estimateHeading')}</SectionHeader>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <GlassCard className="p-6 text-center">
            <Badge variant="primary" size="sm">{t('tierBudget')}</Badge>
            <p className="font-mono text-3xl md:text-4xl text-primary mt-3">${estimatedTotal.budget.toLocaleString()}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('tierBudgetDetail')}</p>
          </GlassCard>
          <GlassCard className="p-6 text-center">
            <Badge variant="tertiary" size="sm">{t('tierMidRange')}</Badge>
            <p className="font-mono text-3xl md:text-4xl text-tertiary mt-3">${estimatedTotal.mid.toLocaleString()}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('tierMidRangeDetail')}</p>
          </GlassCard>
          <GlassCard className="p-6 text-center">
            <Badge variant="secondary" size="sm">{t('tierLuxury')}</Badge>
            <p className="font-mono text-3xl md:text-4xl text-secondary mt-3">${estimatedTotal.luxury.toLocaleString()}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('tierLuxuryDetail')}</p>
          </GlassCard>
        </div>
        <p className="text-xs text-on-surface-variant mt-3 text-center">
          {t('estimateNotePrefix')}{' '}
          <Link href="/travel/budget-calculator" className="text-primary hover:underline">
            {t('estimateNoteLink')}
          </Link>{' '}
          {t('estimateNoteSuffix')}
        </p>
      </section>

      {/* Affiliate slots: flights + insurance */}
      <section className="max-w-[1100px] mx-auto px-6 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AffiliateSlot id="flights" placement="travel-from" context={origin.slug} />
          <AffiliateSlot id="insurance" placement="travel-from" context={origin.slug} />
        </div>
      </section>

      {/* Cheapest base + recommended */}
      <section className="max-w-[1100px] mx-auto px-6 mb-16">
        <SectionHeader className="mb-6">{t('baseCitiesHeading')}</SectionHeader>
        {cheapestNearestCity && (
          <GlassCard className="p-6 md:p-8 mb-6">
            <Badge variant="primary" size="sm">{t('cheapestBaseBadge')}</Badge>
            <h3 className="font-headline text-2xl uppercase tracking-tight mt-3 mb-2">{cheapestNearestCity.name}</h3>
            <p className="text-on-surface-variant text-sm leading-relaxed mb-4">
              {t('cheapestBaseDescription', { amount: cheapestNearestCity.accommodation.avgNightlyUsd, transit: cheapestNearestCity.transport.publicTransit.toLowerCase() })}
            </p>
            <Link href={`/cities/${cheapestNearestCity.slug}`} className="inline-block bg-primary text-on-primary px-5 py-2.5 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:scale-105 transition-transform">
              {t('viewCityGuide', { city: cheapestNearestCity.name })}
            </Link>
          </GlassCard>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {origin.nearestCities.map((citySlug) => {
            const city = getCityBySlug(citySlug)
            if (!city) return null
            return (
              <Link key={city.slug} href={`/cities/${city.slug}`} className="group">
                <GlassCard className="p-4" hover>
                  <h4 className="font-headline text-sm uppercase tracking-tight group-hover:text-primary transition-colors">{city.name}</h4>
                  <p className="text-xs text-on-surface-variant mt-1">{t('cityNightlyAvg', { amount: city.accommodation.avgNightlyUsd })}</p>
                </GlassCard>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Quick links */}
      <section className="max-w-[1100px] mx-auto px-6 pb-20">
        <GlassCard className="p-8 text-center">
          <h2 className="font-headline text-2xl md:text-3xl uppercase tracking-tight mb-4">{t('ctaHeading')}</h2>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href={`/cities/from/${origin.slug}`} className="bg-primary text-on-primary px-6 py-2.5 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:scale-105 transition-transform">
              {t('citiesFromLink', { name: origin.name })}
            </Link>
            <Link href="/travel/visa" className="border border-white/20 px-6 py-2.5 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:bg-white/5 transition-colors">
              {t('visaGuideLink')}
            </Link>
            <Link href="/travel/budget-calculator" className="border border-white/20 px-6 py-2.5 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:bg-white/5 transition-colors">
              {t('budgetCalculatorLink')}
            </Link>
            <Link href="/travel/tickets" className="border border-white/20 px-6 py-2.5 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:bg-white/5 transition-colors">
              {t('matchTicketsLink')}
            </Link>
          </div>
        </GlassCard>
      </section>
    </>
  )
}

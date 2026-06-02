import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { notFound } from 'next/navigation'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import SectionHeader from '@/components/ui/SectionHeader'
import AffiliateSlot from '@/components/monetization/AffiliateSlot'
import { getAllOriginCountries, getOriginCountry } from '@/data/travel-data'
import { getAllCities, getCityBySlug } from '@/data/cities-data'
import { buildOGMeta, breadcrumbJsonLd } from '@/lib/og-utils'
import { buildAlternates } from '@/lib/seo/build-alternates'

export const revalidate = 86400

interface FromCountryPageProps {
  params: Promise<{ locale: string; country: string }>
}

export async function generateMetadata({ params }: FromCountryPageProps): Promise<Metadata> {
  const { locale, country: slug } = await params
  const origin = getOriginCountry(slug)
  if (!origin) return {}

  const t = await getTranslations({ locale, namespace: 'citiesFromPage' })

  const title = t('metaTitle', { name: origin.name })
  const description = t('metaDescription', {
    name: origin.name,
    cost: origin.flightCostBudget === 0 ? t('flightCostDomestic') : `$${origin.flightCostBudget}`,
  })
  const alternates = buildAlternates(locale, `/cities/from/${slug}`)

  return {
    title,
    description,
    alternates,
    ...buildOGMeta({ title, description, url: alternates.canonical, locale }),
  }
}

export default async function CitiesFromCountryPage({ params }: FromCountryPageProps) {
  const { country: slug } = await params
  const origin = getOriginCountry(slug)
  if (!origin) notFound()

  const t = await getTranslations('citiesFromPage')

  const recommendedCities = origin.nearestCities
    .map((citySlug) => getCityBySlug(citySlug))
    .filter(Boolean)

  const allCities = getAllCities()

  const breadcrumbs = breadcrumbJsonLd([
    { name: t('breadcrumbHome'), url: 'https://kickoracle.com' },
    { name: t('breadcrumbHostCities'), url: 'https://kickoracle.com/cities' },
    { name: t('breadcrumbFrom', { name: origin.name }), url: `https://kickoracle.com/cities/from/${slug}` },
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />

      {/* Hero */}
      <section className="relative py-20 md:py-32 px-6 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="relative z-10 max-w-[1100px] mx-auto text-center">
          <Badge variant="tertiary" size="md">{t('heroBadge')}</Badge>
          <p className="text-5xl md:text-6xl mt-4 mb-2">{origin.flag}</p>
          <h1 className="font-headline text-4xl md:text-7xl tracking-wide uppercase mb-4">
            {t('heroFromPrefix')} <span className="gradient-text">{origin.name}</span>
          </h1>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto">
            {t('heroDescription', { name: origin.name })}
          </p>
        </div>
      </section>

      {/* Flight + Visa stats */}
      <section className="max-w-[1100px] mx-auto px-6 -mt-4 mb-16 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <GlassCard className="p-5 text-center">
            <p className="font-mono text-2xl text-primary">${origin.flightCostBudget || '—'}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('budgetFlight')}</p>
          </GlassCard>
          <GlassCard className="p-5 text-center">
            <p className="font-mono text-2xl text-tertiary">${origin.flightCostMidRange}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('midRangeFlight')}</p>
          </GlassCard>
          <GlassCard className="p-5 text-center">
            <p className="font-mono text-2xl text-on-surface">{origin.flightHours}h</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('flightTime')}</p>
          </GlassCard>
          <GlassCard className="p-5 text-center">
            <p className="font-mono text-2xl text-on-surface">{origin.typicalStops === 0 ? t('routeNonStop') : t('routeStops', { count: origin.typicalStops })}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('typicalRoute')}</p>
          </GlassCard>
        </div>
      </section>

      {/* Visa + travel tip */}
      <section className="max-w-[1100px] mx-auto px-6 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard className="p-6 md:p-8">
            <h3 className="font-headline text-lg uppercase tracking-tight mb-4">{t('visaRequirements')}</h3>
            <ul className="space-y-3 text-sm text-on-surface-variant">
              <li className="flex items-center justify-between">
                <span>🇺🇸 {t('countryUsa')}</span>
                <Badge variant={origin.needsUsVisa ? 'secondary' : 'primary'} size="sm">
                  {origin.needsUsVisa ? t('visaRequired') : t('estaOk')}
                </Badge>
              </li>
              <li className="flex items-center justify-between">
                <span>🇨🇦 {t('countryCanada')}</span>
                <Badge variant={origin.needsCanadaVisa ? 'secondary' : 'primary'} size="sm">
                  {origin.needsCanadaVisa ? t('visaRequired') : t('etaOk')}
                </Badge>
              </li>
              <li className="flex items-center justify-between">
                <span>🇲🇽 {t('countryMexico')}</span>
                <Badge variant={origin.needsMexicoVisa ? 'secondary' : 'primary'} size="sm">
                  {origin.needsMexicoVisa ? t('visaRequired') : t('fmmOk')}
                </Badge>
              </li>
              {origin.fifaPassEligible && (
                <li className="mt-4 pt-4 border-t border-white/[0.08]">
                  <Badge variant="tertiary" size="sm">{t('fifaPassEligible')}</Badge>
                  <p className="text-xs mt-2">{t('fifaPassNote')}</p>
                </li>
              )}
            </ul>
          </GlassCard>

          <GlassCard className="p-6 md:p-8">
            <h3 className="font-headline text-lg uppercase tracking-tight mb-3">{t('travelTip')}</h3>
            <p className="text-on-surface-variant text-sm leading-relaxed mb-4">{origin.travelTip}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-4 mb-2">{t('originAirports')}</p>
            <div className="flex flex-wrap gap-2">
              {origin.airports.map((ap) => (
                <span key={ap} className="font-mono text-xs bg-primary/10 text-primary px-2 py-1 rounded">{ap}</span>
              ))}
            </div>
          </GlassCard>
        </div>
      </section>

      {/* Affiliate slot — flights */}
      <section className="max-w-[1100px] mx-auto px-6 mb-16">
        <AffiliateSlot id="flights" placement="cities-from" context={origin.slug} />
      </section>

      {/* Recommended cities */}
      <section className="max-w-[1100px] mx-auto px-6 mb-16">
        <SectionHeader className="mb-8">{t('recommendedHostCities')}</SectionHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendedCities.map((city) => city && (
            <Link key={city.slug} href={`/cities/${city.slug}`} className="group">
              <GlassCard className="p-6 h-full" hover>
                <h3 className="font-headline text-lg uppercase tracking-tight mb-1 group-hover:text-primary transition-colors">
                  {city.name}
                </h3>
                <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-3">
                  {city.state}, {city.country}
                </p>
                <p className="text-on-surface-variant text-sm leading-relaxed line-clamp-3">
                  {city.description}
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <Badge variant="outline" size="sm">{t('perNight', { amount: city.accommodation.avgNightlyUsd })}</Badge>
                  {city.accommodation.fanZoneNearby && <Badge variant="primary" size="sm">{t('fanZone')}</Badge>}
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>
      </section>

      {/* All cities fallback */}
      <section className="max-w-[1100px] mx-auto px-6 pb-20">
        <GlassCard className="p-6 md:p-8">
          <h3 className="font-headline text-lg uppercase tracking-tight mb-3">{t('allHostCities')}</h3>
          <div className="flex flex-wrap gap-2">
            {allCities.map((city) => (
              <Link
                key={city.slug}
                href={`/cities/${city.slug}`}
                className="px-3 py-1.5 text-xs rounded-lg border border-white/10 hover:border-primary hover:text-primary transition-colors"
              >
                {city.name}
              </Link>
            ))}
          </div>
        </GlassCard>
      </section>
    </>
  )
}

import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { notFound } from 'next/navigation'
import { getCityBySlug } from '@/data/cities-data'
import { getAllVenues } from '@/lib/data-service'
import { buildOGMeta, breadcrumbJsonLd } from '@/lib/og-utils'
import { buildAlternates } from '@/lib/seo/build-alternates'
import type { Venue } from '@/lib/types'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import SectionHeader from '@/components/ui/SectionHeader'

export const revalidate = 3600

/* ---------- Metadata ---------- */

interface TransportPageProps {
  params: Promise<{ locale: string; city: string }>
}

export async function generateMetadata({ params }: TransportPageProps): Promise<Metadata> {
  const { locale, city: slug } = await params
  const city = getCityBySlug(slug)
  if (!city) return {}

  const t = await getTranslations({ locale, namespace: 'cityTransportPage' })
  const title = t('metaTitle', { city: city.name })
  const description = t('metaDescription', {
    city: city.name,
    airportCode: city.transport.airportCode,
  })
  const alternates = buildAlternates(locale, `/cities/${slug}/transport`)

  return {
    title,
    description,
    keywords: t('metaKeywords', {
      city: city.name,
      airportCode: city.transport.airportCode,
    }),
    alternates,
    ...buildOGMeta({ title, description, url: alternates.canonical, locale }),
  }
}

/* ---------- Helpers ---------- */

const COUNTRY_FLAG: Record<string, string> = {
  US: '\u{1F1FA}\u{1F1F8}',
  MX: '\u{1F1F2}\u{1F1FD}',
  CA: '\u{1F1E8}\u{1F1E6}',
}

/** Navigation app lists keyed by country code (proper nouns — not translated) */
const TRANSIT_APPS: Record<string, string[]> = {
  US: ['Google Maps', 'Apple Maps', 'Transit App', 'Citymapper'],
  MX: ['Google Maps', 'Moovit', 'Uber'],
  CA: ['Google Maps', 'Transit App', 'Citymapper'],
}

type Translator = Awaited<ReturnType<typeof getTranslations>>

function getStadiumTips(venue: Venue, t: Translator): string[] {
  const tips: string[] = []

  if (venue.roofType === 'Retractable' || venue.roofType === 'Fixed') {
    tips.push(t('stadiumTipRoofCovered', { venue: venue.name, roofType: venue.roofType.toLowerCase() }))
  } else {
    tips.push(t('stadiumTipOpenAir', { venue: venue.name }))
  }

  tips.push(t('stadiumTipCapacity', { capacity: venue.capacity.toLocaleString() }))

  if (venue.altitudeMeters > 1500) {
    tips.push(t('stadiumTipAltitude', { altitude: venue.altitudeMeters.toLocaleString() }))
  }

  if (venue.city !== venue.metro) {
    tips.push(t('stadiumTipMetro', { city: venue.city, metro: venue.metro }))
  }

  tips.push(t('stadiumTipArrive'))
  tips.push(t('stadiumTipParking'))

  return tips
}

/* ---------- Sub-components ---------- */

function InfoTile({
  label,
  value,
  accent = 'primary',
}: {
  label: string
  value: React.ReactNode
  accent?: 'primary' | 'secondary' | 'tertiary'
}) {
  const colorMap = {
    primary: 'text-primary border-primary/20',
    secondary: 'text-secondary border-secondary/20',
    tertiary: 'text-tertiary border-tertiary/20',
  }
  return (
    <div className={`glass-panel rounded-xl border ${colorMap[accent]} p-5`}>
      <p className="text-xs font-label uppercase tracking-widest text-on-surface-variant mb-2">
        {label}
      </p>
      <div className="text-on-surface font-body">{value}</div>
    </div>
  )
}

function TipCard({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 items-start">
      <span className="shrink-0 w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-lg">
        {icon}
      </span>
      <div>
        <h4 className="font-label text-sm font-semibold text-on-surface mb-1">{title}</h4>
        <p className="text-on-surface-variant text-sm leading-relaxed">{children}</p>
      </div>
    </div>
  )
}

/* ---------- Page ---------- */

export default async function CityTransportPage({ params }: TransportPageProps) {
  const { city: slug } = await params
  const city = getCityBySlug(slug)
  if (!city) notFound()

  const t = await getTranslations('cityTransportPage')

  const venues = getAllVenues()
  const cityVenues = city.venueIds
    .map((id) => venues.find((v) => v.id === id))
    .filter((v): v is Venue => v !== undefined)

  const flag = COUNTRY_FLAG[city.countryCode] ?? ''
  const transitAppList = TRANSIT_APPS[city.countryCode] ?? TRANSIT_APPS.US
  const transitAppNote =
    city.countryCode === 'MX'
      ? t('navAppsNoteMexico')
      : city.countryCode === 'CA'
        ? t('navAppsNoteCanada')
        : t('navAppsNoteDefault')

  const breadcrumbs = breadcrumbJsonLd([
    { name: t('breadcrumbHome'), url: 'https://kickoracle.com' },
    { name: t('breadcrumbHostCities'), url: 'https://kickoracle.com/cities' },
    { name: city.name, url: `https://kickoracle.com/cities/${slug}` },
    { name: t('breadcrumbTransport'), url: `https://kickoracle.com/cities/${slug}/transport` },
  ])

  const airportCodes = city.transport.airportCode.split('/')

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />

      {/* Hero */}
      <section className="relative py-24 md:py-36 px-6 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] rounded-full bg-tertiary/8 blur-[180px]" />
        <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] rounded-full bg-primary/6 blur-[160px]" />
        <div className="relative z-10 max-w-[1440px] mx-auto text-center">
          <Badge variant="primary" size="md">{t('badge')}</Badge>
          <h1 className="font-headline text-5xl md:text-8xl tracking-wide uppercase mt-4 mb-2">
            {t('heroHeadline')}
          </h1>
          <p className="text-on-surface-variant text-xl mb-1">
            {flag} {city.name} &middot; {city.state}, {city.country}
          </p>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto mt-3">
            {t('heroSubtitle', { city: city.name })}
          </p>
        </div>
      </section>

      {/* Main content */}
      <section className="max-w-[1440px] mx-auto px-6 pb-20">
        <div className="space-y-12">

          {/* Transport overview tiles */}
          <div>
            <SectionHeader className="mb-6">{t('atAGlance')}</SectionHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <InfoTile label={t('airport')} accent="primary" value={
                <div>
                  <p className="font-body">{city.transport.airport}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {airportCodes.map((code) => (
                      <span
                        key={code}
                        className="font-mono text-xs px-2 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-primary"
                      >
                        {code.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              } />
              <InfoTile label={t('publicTransit')} accent="tertiary" value={
                <p className="font-body text-sm">{city.transport.publicTransit}</p>
              } />
              <InfoTile label={t('rideshare')} accent="secondary" value={
                <p className="font-body text-sm">
                  {city.transport.rideshare
                    ? t('rideshareAvailableShort')
                    : t('rideshareLimitedShort')}
                </p>
              } />
              <InfoTile label={t('walkability')} accent="primary" value={
                <p className="font-body text-sm">{city.transport.walkability}</p>
              } />
            </div>
          </div>

          {/* Airport section */}
          <div>
            <SectionHeader className="mb-6">{t('airportArrivals')}</SectionHeader>
            <GlassCard className="p-6 md:p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="font-headline text-2xl uppercase tracking-tight">
                    {city.transport.airport}
                  </h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {airportCodes.map((code) => (
                      <Badge key={code} variant="primary" size="md">{code.trim()}</Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <TipCard icon="&#9992;" title={t('airportToCity')}>
                    {city.countryCode === 'MX'
                      ? t('airportToCityBodyMexico', { airportCode: city.transport.airportCode })
                      : t('airportToCityBodyDefault', { airportCode: city.transport.airportCode })}
                  </TipCard>
                  <TipCard icon="&#128652;" title={t('publicTransitFromAirport')}>
                    {t('airportPublicTransitBody', { transit: city.transport.publicTransit })}
                  </TipCard>
                </div>
                <div className="space-y-4">
                  <TipCard icon="&#128176;" title={t('currencyPayment')}>
                    {t('currencyPaymentBody', { currency: city.currency })}
                    {city.countryCode === 'MX' && t('currencyPaymentMexicoSuffix')}
                    {city.countryCode === 'CA' && t('currencyPaymentCanadaSuffix')}
                  </TipCard>
                  <TipCard icon="&#128246;" title={t('simCardEsim')}>
                    {city.esimAvailable
                      ? t('simCardEsimBodyAvailable', { airportCode: city.transport.airportCode })
                      : t('simCardEsimBodyLimited')}
                  </TipCard>
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Public Transit section */}
          <div>
            <SectionHeader className="mb-6">{t('publicTransit')}</SectionHeader>
            <GlassCard className="p-6 md:p-8">
              <p className="text-on-surface text-lg leading-relaxed mb-6">
                {city.transport.publicTransit}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-panel rounded-xl border border-white/[0.08] p-5">
                  <p className="text-xs font-label uppercase tracking-widest text-primary mb-2">{t('matchDayService')}</p>
                  <p className="text-on-surface-variant text-sm leading-relaxed">
                    {t('matchDayServiceText')}
                  </p>
                </div>
                <div className="glass-panel rounded-xl border border-white/[0.08] p-5">
                  <p className="text-xs font-label uppercase tracking-widest text-tertiary mb-2">{t('faresPasses')}</p>
                  <p className="text-on-surface-variant text-sm leading-relaxed">
                    {city.countryCode === 'MX'
                      ? t('faresPassesMexico')
                      : city.countryCode === 'CA'
                        ? t('faresPassesCanada')
                        : t('faresPassesDefault')}
                  </p>
                </div>
                <div className="glass-panel rounded-xl border border-white/[0.08] p-5">
                  <p className="text-xs font-label uppercase tracking-widest text-secondary mb-2">{t('crowdTips')}</p>
                  <p className="text-on-surface-variant text-sm leading-relaxed">
                    {t('crowdTipsText')}
                  </p>
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Rideshare section */}
          <div>
            <SectionHeader className="mb-6">{t('rideshareTaxis')}</SectionHeader>
            <GlassCard className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <Badge variant={city.transport.rideshare ? 'primary' : 'outline'} size="md">
                  {city.transport.rideshare ? t('rideshareAvailableBadge') : t('rideshareLimitedBadge')}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-label text-xs uppercase tracking-widest text-primary mb-3">
                    {t('availability')}
                  </h4>
                  <p className="text-on-surface-variant text-sm leading-relaxed">
                    {city.transport.rideshare
                      ? t('rideshareAvailableBody', { city: city.name })
                      : t('rideshareLimitedBody', { city: city.name })}
                  </p>
                </div>
                <div>
                  <h4 className="font-label text-xs uppercase tracking-widest text-tertiary mb-3">
                    {t('matchDayTips')}
                  </h4>
                  <ul className="space-y-2 text-on-surface-variant text-sm">
                    <li className="flex items-start gap-2">
                      <span className="text-tertiary mt-0.5 shrink-0">&bull;</span>
                      {t('rideshareTipPickup')}
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-tertiary mt-0.5 shrink-0">&bull;</span>
                      {t('rideshareTipWait')}
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-tertiary mt-0.5 shrink-0">&bull;</span>
                      {t('rideshareTipWalk')}
                    </li>
                    {city.countryCode === 'MX' && (
                      <li className="flex items-start gap-2">
                        <span className="text-tertiary mt-0.5 shrink-0">&bull;</span>
                        {t('rideshareTipMexico')}
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Walkability section */}
          <div>
            <SectionHeader className="mb-6">{t('walkability')}</SectionHeader>
            <GlassCard className="p-6 md:p-8">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-on-surface text-lg leading-relaxed mb-4">
                    {city.transport.walkability}
                  </p>
                  <div className="space-y-3">
                    <div className="flex items-start gap-2 text-on-surface-variant text-sm">
                      <span className="text-primary mt-0.5 shrink-0">&bull;</span>
                      {t('walkabilityTipShoes')}
                    </div>
                    <div className="flex items-start gap-2 text-on-surface-variant text-sm">
                      <span className="text-primary mt-0.5 shrink-0">&bull;</span>
                      {city.weather.summerHighC >= 32
                        ? t('walkabilityTipHot', {
                            highC: city.weather.summerHighC,
                            highF: Math.round(city.weather.summerHighC * 1.8 + 32),
                          })
                        : t('walkabilityTipPleasant', {
                            highC: city.weather.summerHighC,
                            highF: Math.round(city.weather.summerHighC * 1.8 + 32),
                          })}
                    </div>
                    <div className="flex items-start gap-2 text-on-surface-variant text-sm">
                      <span className="text-primary mt-0.5 shrink-0">&bull;</span>
                      {t('walkabilityTipFanZones')}
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Getting to the Stadium */}
          {cityVenues.length > 0 && (
            <div>
              <SectionHeader className="mb-6">
                {t('gettingToStadiums', { count: cityVenues.length })}
              </SectionHeader>

              <div className="space-y-6">
                {cityVenues.map((venue) => {
                  const tips = getStadiumTips(venue, t)
                  return (
                    <GlassCard key={venue.id} className="p-6 md:p-8">
                      <div className="flex items-start justify-between mb-6">
                        <div>
                          <h3 className="font-headline text-2xl uppercase tracking-tight">
                            {venue.name}
                          </h3>
                          <p className="text-on-surface-variant text-sm mt-1">
                            {venue.city}, {venue.state}
                          </p>
                        </div>
                        <Badge variant="tertiary" size="md">{t('venue')}</Badge>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="glass-panel rounded-xl border border-white/[0.08] p-4 text-center">
                          <p className="font-mono text-2xl text-primary">
                            {venue.capacity.toLocaleString()}
                          </p>
                          <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">
                            {t('capacity')}
                          </p>
                        </div>
                        <div className="glass-panel rounded-xl border border-white/[0.08] p-4 text-center">
                          <p className="font-mono text-lg text-on-surface">{venue.roofType}</p>
                          <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">
                            {t('roof')}
                          </p>
                        </div>
                        <div className="glass-panel rounded-xl border border-white/[0.08] p-4 text-center">
                          <p className="font-mono text-sm text-on-surface">
                            {venue.coordinates.lat.toFixed(4)}&deg;N
                          </p>
                          <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">
                            {t('latitude')}
                          </p>
                        </div>
                        <div className="glass-panel rounded-xl border border-white/[0.08] p-4 text-center">
                          <p className="font-mono text-sm text-on-surface">
                            {Math.abs(venue.coordinates.lng).toFixed(4)}&deg;W
                          </p>
                          <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">
                            {t('longitude')}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h4 className="font-label text-xs uppercase tracking-widest text-primary mb-2">
                          {t('stadiumAccessTips')}
                        </h4>
                        {tips.map((tip, i) => (
                          <div key={i} className="flex items-start gap-2 text-on-surface-variant text-sm">
                            <span className="text-primary mt-0.5 shrink-0">&bull;</span>
                            {tip}
                          </div>
                        ))}
                      </div>

                      {venue.notes && (
                        <div className="mt-6 p-4 rounded-xl bg-tertiary/8 border border-tertiary/20">
                          <p className="text-tertiary text-sm font-label">
                            <span className="font-bold">{t('noteLabel')}</span> {venue.notes}
                          </p>
                        </div>
                      )}
                    </GlassCard>
                  )
                })}
              </div>
            </div>
          )}

          {/* Transport Tips */}
          <div>
            <SectionHeader className="mb-6">{t('essentialTransportTips')}</SectionHeader>
            <GlassCard className="p-6 md:p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left column */}
                <div className="space-y-5">
                  <TipCard icon="&#128241;" title={t('navigationApps')}>
                    {t('navAppsBody', { apps: transitAppList.join(', '), note: transitAppNote })}
                  </TipCard>
                  <TipCard icon="&#128246;" title={t('stayConnected')}>
                    {city.esimAvailable
                      ? t('stayConnectedEsim')
                      : t('stayConnectedSim')}
                    {' '}{t('stayConnectedSuffix')}
                  </TipCard>
                  <TipCard icon="&#9200;" title={t('timeZone')}>
                    {t('timeZoneIntro', { city: city.name })}{' '}
                    <span className="font-mono text-primary">{city.timezone}</span>{' '}
                    {t('timeZoneMid')}
                    {' '}(UTC{city.utcOffset >= 0 ? '+' : ''}{city.utcOffset}).{' '}
                    {t('timeZoneOutro')}
                  </TipCard>
                </div>

                {/* Right column */}
                <div className="space-y-5">
                  <TipCard icon="&#127915;" title={t('matchDayPlanning')}>
                    {t('matchDayPlanningBody')}
                  </TipCard>
                  <TipCard icon="&#128179;" title={t('paymentFares')}>
                    {city.countryCode === 'MX'
                      ? t('paymentFaresMexico')
                      : t('paymentFaresDefault')}
                  </TipCard>
                  <TipCard icon="&#128682;" title={t('accessibility')}>
                    {t('accessibilityBody')}
                  </TipCard>
                </div>
              </div>
            </GlassCard>
          </div>

        </div>
      </section>

      {/* Navigation */}
      <section className="max-w-[1440px] mx-auto px-6 pb-20">
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href={`/cities/${slug}`}
            className="border border-white/20 text-on-surface px-8 py-3 rounded-2xl font-label font-semibold uppercase tracking-widest hover:bg-white/[0.06] transition-colors"
          >
            {t('cityGuideNav', { city: city.name })}
          </Link>
          <Link
            href={`/cities/${slug}/hotels`}
            className="border border-white/20 text-on-surface px-8 py-3 rounded-2xl font-label font-semibold uppercase tracking-widest hover:bg-white/[0.06] transition-colors"
          >
            {t('hotels')}
          </Link>
          <Link
            href={`/cities/${slug}/schedule`}
            className="bg-primary text-on-primary px-8 py-3 rounded-2xl font-label font-bold uppercase tracking-widest hover:scale-105 transition-transform"
          >
            {t('matchSchedule')}
          </Link>
          <Link
            href={`/cities/${slug}/tickets`}
            className="border border-white/20 text-on-surface px-8 py-3 rounded-2xl font-label font-semibold uppercase tracking-widest hover:bg-white/[0.06] transition-colors"
          >
            {t('tickets')}
          </Link>
          <Link
            href="/cities"
            className="border border-white/20 text-on-surface px-8 py-3 rounded-2xl font-label font-semibold uppercase tracking-widest hover:bg-white/[0.06] transition-colors"
          >
            {t('allHostCities')}
          </Link>
        </div>
      </section>
    </>
  )
}

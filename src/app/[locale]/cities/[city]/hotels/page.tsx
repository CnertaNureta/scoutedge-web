import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { notFound } from 'next/navigation'
import { getCityBySlug, type HostCity } from '@/data/cities-data'
import { buildOGMeta, breadcrumbJsonLd } from '@/lib/og-utils'
import { buildAlternates } from '@/lib/seo/build-alternates'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import SectionHeader from '@/components/ui/SectionHeader'

export const revalidate = 3600

/* ---------- Metadata ---------- */

interface HotelPageProps {
  params: Promise<{ locale: string; city: string }>
}

export async function generateMetadata({ params }: HotelPageProps): Promise<Metadata> {
  const { locale, city: slug } = await params
  const city = getCityBySlug(slug)
  if (!city) return {}

  const t = await getTranslations({ locale, namespace: 'cityHotelsPage' })
  const title = t('metaTitle', { city: city.name })
  const description = t('metaDescription', {
    city: city.name,
    budget: city.accommodation.budgetRange,
    mid: city.accommodation.midRange,
    luxury: city.accommodation.luxury,
    avg: city.accommodation.avgNightlyUsd,
  })
  const alternates = buildAlternates(locale, `/cities/${slug}/hotels`)

  return {
    title,
    description,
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

function priceSymbol(level: HostCity['food']['priceLevel']): string {
  const map: Record<string, string> = { budget: '$', moderate: '$$', expensive: '$$$' }
  return map[level] ?? '$$'
}

function safetyVariant(
  level: HostCity['safety']['level']
): 'primary' | 'tertiary' | 'secondary' | 'outline' {
  const map: Record<string, 'primary' | 'tertiary' | 'secondary' | 'outline'> = {
    'very safe': 'primary',
    safe: 'tertiary',
    moderate: 'secondary',
    caution: 'outline',
  }
  return map[level] ?? 'outline'
}

function tierIcon(tier: 'budget' | 'mid' | 'luxury'): string {
  const map = { budget: '$', mid: '$$', luxury: '$$$' }
  return map[tier]
}

/* ---------- Sub-components ---------- */

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-baseline py-2 border-b border-white/[0.06] last:border-0">
      <span className="text-on-surface-variant text-sm">{label}</span>
      <span className="text-on-surface font-label text-sm text-right max-w-[60%]">{value}</span>
    </div>
  )
}

function AccommodationTierCard({
  tier,
  label,
  range,
  description,
  borderColor,
  labelColor,
}: {
  tier: 'budget' | 'mid' | 'luxury'
  label: string
  range: string
  description: string
  borderColor: string
  labelColor: string
}) {
  return (
    <GlassCard className="p-6 md:p-8" hover>
      <div className="flex items-start justify-between mb-4">
        <span className={`text-xs font-label uppercase tracking-widest ${labelColor}`}>{label}</span>
        <span className={`font-mono text-2xl ${labelColor}`}>{tierIcon(tier)}</span>
      </div>
      <p className="font-mono text-lg text-on-surface mb-3">{range}</p>
      <p className="text-on-surface-variant text-sm leading-relaxed">{description}</p>
      <div className={`mt-4 h-px w-full ${borderColor}`} />
    </GlassCard>
  )
}

function BookingTip({ title, text }: { title: string; text: string }) {
  return (
    <div className="py-4 border-b border-white/[0.06] last:border-0">
      <h4 className="font-label text-sm font-bold text-on-surface uppercase tracking-wide mb-1">{title}</h4>
      <p className="text-on-surface-variant text-sm leading-relaxed">{text}</p>
    </div>
  )
}

/* ---------- Page ---------- */

export default async function CityHotelsPage({ params }: HotelPageProps) {
  const { city: slug } = await params
  const city = getCityBySlug(slug)
  if (!city) notFound()

  const t = await getTranslations('cityHotelsPage')

  const flag = COUNTRY_FLAG[city.countryCode] ?? ''
  const isMexico = city.countryCode === 'MX'
  const isCanada = city.countryCode === 'CA'

  const breadcrumbs = breadcrumbJsonLd([
    { name: t('breadcrumbHome'), url: 'https://kickoracle.com' },
    { name: t('breadcrumbHostCities'), url: 'https://kickoracle.com/cities' },
    { name: city.name, url: `https://kickoracle.com/cities/${slug}` },
    { name: t('breadcrumbHotels'), url: `https://kickoracle.com/cities/${slug}/hotels` },
  ])

  const tippingNote = isMexico
    ? t('tippingNoteMexico', { percent: city.food.tipPercentage })
    : isCanada
      ? t('tippingNoteCanada', { percent: city.food.tipPercentage })
      : t('tippingNoteDefault', { percent: city.food.tipPercentage })

  const budgetDescription = isMexico
    ? t('budgetDescriptionMexico')
    : isCanada
      ? t('budgetDescriptionCanada')
      : t('budgetDescriptionDefault')

  const midDescription = isMexico
    ? t('midDescriptionMexico')
    : isCanada
      ? t('midDescriptionCanada')
      : t('midDescriptionDefault')

  const luxuryDescription = isMexico
    ? t('luxuryDescriptionMexico')
    : isCanada
      ? t('luxuryDescriptionCanada')
      : t('luxuryDescriptionDefault')

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />

      {/* Hero */}
      <section className="relative py-24 md:py-36 px-6 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] rounded-full bg-tertiary/8 blur-[180px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-primary/6 blur-[160px]" />
        <div className="relative z-10 max-w-[1440px] mx-auto text-center">
          <Badge variant="tertiary" size="md">{t('badge')}</Badge>
          <h1 className="font-headline text-5xl md:text-8xl tracking-wide uppercase mt-4 mb-2">
            {city.name} <span className="text-primary">{t('hotelsWord')}</span>
          </h1>
          <p className="text-on-surface-variant text-xl mb-1">
            {flag} {city.state}, {city.country}
          </p>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto mt-3">
            {t('heroSubtitle', { city: city.name })}
          </p>
        </div>
      </section>

      {/* Average nightly rate hero stat */}
      <section className="max-w-[1440px] mx-auto px-6 -mt-8 mb-12 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-panel rounded-xl border border-white/[0.08] p-5 text-center">
            <p className="font-mono text-3xl text-primary">${city.accommodation.avgNightlyUsd}</p>
            <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">
              {t('avgNight')}
            </p>
          </div>
          <div className="glass-panel rounded-xl border border-white/[0.08] p-5 text-center">
            <p className="font-mono text-3xl text-tertiary">{priceSymbol(city.food.priceLevel)}</p>
            <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">
              {t('cityPriceLevel')}
            </p>
          </div>
          <div className="glass-panel rounded-xl border border-white/[0.08] p-5 text-center">
            <p className="font-mono text-2xl text-on-surface">{city.currency.split(' ')[0]}</p>
            <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">
              {t('currency')}
            </p>
          </div>
          <div className="glass-panel rounded-xl border border-white/[0.08] p-5 text-center">
            <p className="font-mono text-lg text-on-surface">
              {city.accommodation.fanZoneNearby ? t('yes') : t('no')}
            </p>
            <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">
              {t('fanZoneNearby')}
            </p>
            {city.accommodation.fanZoneNearby && (
              <Badge variant="primary" size="sm">{t('confirmed')}</Badge>
            )}
          </div>
        </div>
      </section>

      {/* Main content */}
      <section className="max-w-[1440px] mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8">
          {/* Left column */}
          <div className="space-y-12">
            {/* Accommodation Tiers */}
            <div>
              <SectionHeader className="mb-6">{t('accommodationTiers')}</SectionHeader>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <AccommodationTierCard
                  tier="budget"
                  label={t('budget')}
                  range={city.accommodation.budgetRange}
                  description={budgetDescription}
                  borderColor="bg-gradient-to-r from-white/10 to-transparent"
                  labelColor="text-on-surface-variant"
                />
                <AccommodationTierCard
                  tier="mid"
                  label={t('midRange')}
                  range={city.accommodation.midRange}
                  description={midDescription}
                  borderColor="bg-gradient-to-r from-primary/30 to-transparent"
                  labelColor="text-primary"
                />
                <AccommodationTierCard
                  tier="luxury"
                  label={t('luxury')}
                  range={city.accommodation.luxury}
                  description={luxuryDescription}
                  borderColor="bg-gradient-to-r from-tertiary/30 to-transparent"
                  labelColor="text-tertiary"
                />
              </div>
            </div>

            {/* Booking Tips */}
            <div>
              <SectionHeader className="mb-6">{t('bookingTips')}</SectionHeader>
              <GlassCard className="p-6 md:p-8">
                <BookingTip
                  title={t('bookEarly')}
                  text={t('bookEarlyText', { city: city.name })}
                />
                <BookingTip
                  title={t('surgePricingTitle')}
                  text={t('surgePricingText')}
                />
                <BookingTip
                  title={t('neighborhoodStrategyTitle')}
                  text={t('neighborhoodStrategyText', {
                    transit: city.transport.publicTransit.split(';')[0] ?? t('publicTransitLines'),
                  })}
                />
                <BookingTip
                  title={t('alternativeStaysTitle')}
                  text={t('alternativeStaysText')}
                />
                <BookingTip
                  title={t('refundProtectionTitle')}
                  text={t('refundProtectionText')}
                />
              </GlassCard>
            </div>

            {/* What to Know */}
            <div>
              <SectionHeader className="mb-6">{t('whatToKnow')}</SectionHeader>
              <GlassCard className="p-6 md:p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-label text-xs uppercase tracking-widest text-primary mb-2">{t('currencyPaymentTitle')}</h4>
                    <p className="text-on-surface font-body text-sm leading-relaxed">
                      {t('currencyPaymentIntro')} <span className="font-mono">{city.currency}</span>. {t('currencyPaymentCards')}
                      {isMexico && ` ${t('currencyPaymentMexico')}`}
                      {isCanada && ` ${t('currencyPaymentCanada')}`}
                      {!isMexico && !isCanada && ` ${t('currencyPaymentDefault')}`}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-label text-xs uppercase tracking-widest text-primary mb-2">{t('tippingCustomsTitle')}</h4>
                    <p className="text-on-surface font-body text-sm leading-relaxed">{tippingNote}</p>
                  </div>
                  <div>
                    <h4 className="font-label text-xs uppercase tracking-widest text-primary mb-2">{t('safetyTitle')}</h4>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={safetyVariant(city.safety.level)} size="sm">{city.safety.level}</Badge>
                    </div>
                    <p className="text-on-surface font-body text-sm leading-relaxed">{city.safety.notes}</p>
                  </div>
                  <div>
                    <h4 className="font-label text-xs uppercase tracking-widest text-primary mb-2">{t('gettingToHotelTitle')}</h4>
                    <p className="text-on-surface font-body text-sm leading-relaxed">
                      {t('flyInto')} <span className="font-mono text-on-surface-variant text-xs">{city.transport.airportCode}</span> ({city.transport.airport}).
                      {city.transport.rideshare
                        ? ` ${t('rideshareAvailable')}`
                        : ` ${t('rideshareUnavailable')}`}
                      {' '}{t('transitConnects', { transit: city.transport.publicTransit.split(';')[0] ?? t('publicTransit') })}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-label text-xs uppercase tracking-widest text-primary mb-2">{t('checkInLanguageTitle')}</h4>
                    <p className="text-on-surface font-body text-sm leading-relaxed">
                      {t('primaryLanguage')} <span className="font-mono">{city.language}</span>.
                      {isMexico && ` ${t('languageMexico')}`}
                      {isCanada && ` ${t('languageCanada')}`}
                      {!isMexico && !isCanada && ` ${t('languageDefault')}`}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-label text-xs uppercase tracking-widest text-primary mb-2">{t('connectivityTitle')}</h4>
                    <p className="text-on-surface font-body text-sm leading-relaxed">
                      {city.esimAvailable
                        ? t('connectivityAvailable')
                        : t('connectivityLimited')}
                    </p>
                  </div>
                </div>
              </GlassCard>
            </div>

            {/* CTA Section */}
            <div>
              <GlassCard className="p-8 md:p-10 text-center">
                <h3 className="font-headline text-2xl md:text-3xl uppercase tracking-tight mb-3">
                  {t('readyToBook')}
                </h3>
                <p className="text-on-surface-variant text-sm max-w-lg mx-auto mb-6">
                  {t('comparePrices', { city: city.name })}
                </p>
                <p className="text-on-surface-variant text-sm mb-2 font-label font-semibold uppercase tracking-widest">
                  {t('averageNightlyRateLabel')} <span className="font-mono text-primary">${city.accommodation.avgNightlyUsd}</span>
                </p>
                <p className="text-on-surface-variant text-xs">
                  {t('pricesSurgeNote')}
                </p>
              </GlassCard>
            </div>
          </div>

          {/* Right sidebar */}
          <aside className="hidden lg:block">
            <GlassCard className="p-6 sticky top-24">
              <h3 className="font-headline text-lg uppercase tracking-tight mb-4">{t('quickReference')}</h3>

              <InfoRow label={t('avgNightlyRate')} value={
                <span className="font-mono text-primary">${city.accommodation.avgNightlyUsd}</span>
              } />
              <InfoRow label={t('budgetRange')} value={
                <span className="font-mono text-xs">{city.accommodation.budgetRange}</span>
              } />
              <InfoRow label={t('midRange')} value={
                <span className="font-mono text-xs">{city.accommodation.midRange}</span>
              } />
              <InfoRow label={t('luxury')} value={
                <span className="font-mono text-xs">{city.accommodation.luxury}</span>
              } />
              <InfoRow label={t('fanZoneNearby')} value={
                city.accommodation.fanZoneNearby
                  ? <Badge variant="primary" size="sm">{t('yes')}</Badge>
                  : <span className="text-on-surface-variant">{t('no')}</span>
              } />
              <InfoRow label={t('currency')} value={city.currency} />
              <InfoRow label={t('safetyTitle')} value={
                <Badge variant={safetyVariant(city.safety.level)} size="sm">{city.safety.level}</Badge>
              } />
              <InfoRow label={t('priceLevel')} value={
                <span className="font-mono text-tertiary">{priceSymbol(city.food.priceLevel)}</span>
              } />
              <InfoRow label={t('airport')} value={
                <span className="font-mono text-xs">{city.transport.airportCode}</span>
              } />

              <div className="mt-6 space-y-3">
                <Link
                  href={`/cities/${slug}`}
                  className="block w-full text-center border border-primary/30 text-primary py-2.5 rounded-xl font-label font-semibold uppercase tracking-widest text-sm hover:bg-primary/10 transition-colors"
                >
                  {t('cityGuide')}
                </Link>
              </div>
            </GlassCard>
          </aside>
        </div>

        {/* Mobile sidebar (shown below content on small screens) */}
        <div className="lg:hidden mt-12">
          <SectionHeader className="mb-6">{t('quickReference')}</SectionHeader>
          <GlassCard className="p-6">
            <InfoRow label={t('avgNightlyRate')} value={
              <span className="font-mono text-primary">${city.accommodation.avgNightlyUsd}</span>
            } />
            <InfoRow label={t('budgetRange')} value={
              <span className="font-mono text-xs">{city.accommodation.budgetRange}</span>
            } />
            <InfoRow label={t('midRange')} value={
              <span className="font-mono text-xs">{city.accommodation.midRange}</span>
            } />
            <InfoRow label={t('luxury')} value={
              <span className="font-mono text-xs">{city.accommodation.luxury}</span>
            } />
            <InfoRow label={t('fanZoneNearby')} value={
              city.accommodation.fanZoneNearby
                ? <Badge variant="primary" size="sm">{t('yes')}</Badge>
                : <span className="text-on-surface-variant">{t('no')}</span>
            } />
            <InfoRow label={t('currency')} value={city.currency} />
            <InfoRow label={t('safetyTitle')} value={
              <Badge variant={safetyVariant(city.safety.level)} size="sm">{city.safety.level}</Badge>
            } />

            <div className="mt-6">
              <Link
                href={`/cities/${slug}`}
                className="block w-full text-center border border-primary/30 text-primary py-2.5 rounded-xl font-label font-semibold uppercase tracking-widest text-sm hover:bg-primary/10 transition-colors"
              >
                {t('cityGuide')}
              </Link>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* Bottom nav */}
      <section className="max-w-[1440px] mx-auto px-6 pb-20">
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href={`/cities/${slug}`}
            className="border border-white/20 text-on-surface px-8 py-3 rounded-2xl font-label font-semibold uppercase tracking-widest hover:bg-white/[0.06] transition-colors"
          >
            {t('cityGuideNav', { city: city.name })}
          </Link>
          <Link
            href={`/cities/${slug}/schedule`}
            className="border border-white/20 text-on-surface px-8 py-3 rounded-2xl font-label font-semibold uppercase tracking-widest hover:bg-white/[0.06] transition-colors"
          >
            {t('matchSchedule')}
          </Link>
          <Link
            href={`/cities/${slug}/tickets`}
            className="bg-primary text-on-primary px-8 py-3 rounded-2xl font-label font-bold uppercase tracking-widest hover:scale-105 transition-transform"
          >
            {t('tickets')}
          </Link>
          <Link
            href={`/cities/${slug}/transport`}
            className="border border-white/20 text-on-surface px-8 py-3 rounded-2xl font-label font-semibold uppercase tracking-widest hover:bg-white/[0.06] transition-colors"
          >
            {t('transport')}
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

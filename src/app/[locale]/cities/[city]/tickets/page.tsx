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

type Translator = Awaited<ReturnType<typeof getTranslations>>

/* ---------- Metadata ---------- */

interface TicketsPageProps {
  params: Promise<{ locale: string; city: string }>
}

export async function generateMetadata({ params }: TicketsPageProps): Promise<Metadata> {
  const { locale, city: slug } = await params
  const city = getCityBySlug(slug)
  if (!city) return {}

  const t = await getTranslations({ locale, namespace: 'cityTicketsPage' })
  const title = t('metaTitle', { city: city.name })
  const description = t('metaDescription', { city: city.name })
  const alternates = buildAlternates(locale, `/cities/${slug}/tickets`)

  return {
    title,
    description,
    alternates,
    ...buildOGMeta({ title, description, url: alternates.canonical, locale }),
  }
}

/* ---------- Static ticket tier data ---------- */

interface TicketTier {
  category: number
  label: string
  description: string
  groupStage: string
  roundOf32: string
  roundOf16: string
  quarterFinal: string
  semiFinal: string
  final: string
  variant: 'primary' | 'tertiary' | 'secondary' | 'outline'
  accentBorder: string
  accentBg: string
  accentText: string
}

function buildTicketTiers(t: Translator): TicketTier[] {
  return [
    {
      category: 1,
      label: t('tier1Label'),
      description: t('tier1Description'),
      groupStage: '$300–$600',
      roundOf32: '$400–$750',
      roundOf16: '$500–$900',
      quarterFinal: '$600–$1,200',
      semiFinal: '$800–$1,500',
      final: '$1,000–$2,500',
      variant: 'primary',
      accentBorder: 'border-primary/30',
      accentBg: 'bg-primary/10',
      accentText: 'text-primary',
    },
    {
      category: 2,
      label: t('tier2Label'),
      description: t('tier2Description'),
      groupStage: '$175–$350',
      roundOf32: '$225–$450',
      roundOf16: '$275–$525',
      quarterFinal: '$350–$700',
      semiFinal: '$500–$900',
      final: '$600–$1,500',
      variant: 'tertiary',
      accentBorder: 'border-tertiary/30',
      accentBg: 'bg-tertiary/10',
      accentText: 'text-tertiary',
    },
    {
      category: 3,
      label: t('tier3Label'),
      description: t('tier3Description'),
      groupStage: '$100–$200',
      roundOf32: '$130–$260',
      roundOf16: '$160–$320',
      quarterFinal: '$200–$400',
      semiFinal: '$300–$550',
      final: '$400–$900',
      variant: 'secondary',
      accentBorder: 'border-secondary/30',
      accentBg: 'bg-secondary/10',
      accentText: 'text-secondary',
    },
    {
      category: 4,
      label: t('tier4Label'),
      description: t('tier4Description'),
      groupStage: '$50–$100',
      roundOf32: '$65–$130',
      roundOf16: '$80–$160',
      quarterFinal: '$100–$200',
      semiFinal: '$150–$300',
      final: '$200–$500',
      variant: 'outline',
      accentBorder: 'border-white/20',
      accentBg: 'bg-white/[0.04]',
      accentText: 'text-on-surface-variant',
    },
  ]
}

interface HowToBuyStep {
  step: number
  title: string
  description: string
  badge: string
  variant: 'primary' | 'tertiary' | 'secondary'
}

function buildHowToBuySteps(t: Translator): HowToBuyStep[] {
  return [
    {
      step: 1,
      title: t('step1Title'),
      description: t('step1Description'),
      badge: t('step1Badge'),
      variant: 'primary',
    },
    {
      step: 2,
      title: t('step2Title'),
      description: t('step2Description'),
      badge: t('step2Badge'),
      variant: 'tertiary',
    },
    {
      step: 3,
      title: t('step3Title'),
      description: t('step3Description'),
      badge: t('step3Badge'),
      variant: 'secondary',
    },
  ]
}

interface ImportantTip {
  title: string
  description: string
  icon: string
}

function buildImportantTips(t: Translator): ImportantTip[] {
  return [
    {
      title: t('tipOfficialChannelsTitle'),
      description: t('tipOfficialChannelsDescription'),
      icon: 'shield',
    },
    {
      title: t('tipScamsTitle'),
      description: t('tipScamsDescription'),
      icon: 'alert',
    },
    {
      title: t('tipPhotoIdTitle'),
      description: t('tipPhotoIdDescription'),
      icon: 'id',
    },
    {
      title: t('tipAccessibleSeatingTitle'),
      description: t('tipAccessibleSeatingDescription'),
      icon: 'accessible',
    },
  ]
}

/* ---------- Sub-components ---------- */

function TicketTierCard({
  tier,
  isPremiumVenue,
  t,
}: {
  tier: TicketTier
  isPremiumVenue: boolean
  t: Translator
}) {
  return (
    <GlassCard className="p-6 md:p-8">
      <div className={`absolute top-0 left-0 w-full h-1 ${tier.accentBg}`} />

      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className={`font-mono text-3xl font-bold ${tier.accentText}`}>
              {tier.category}
            </span>
            <div>
              <h3 className="font-headline text-xl uppercase tracking-tight">
                {tier.label}
              </h3>
            </div>
          </div>
          <p className="text-on-surface-variant text-sm mt-2 max-w-md leading-relaxed">
            {tier.description}
          </p>
        </div>
        <Badge variant={tier.variant} size="md">{t('catLabel', { category: tier.category })}</Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-6">
        <PriceCell label={t('groupStage')} price={tier.groupStage} accent={tier.accentText} />
        <PriceCell label={t('roundOf32')} price={tier.roundOf32} accent={tier.accentText} />
        <PriceCell label={t('roundOf16')} price={tier.roundOf16} accent={tier.accentText} />
        <PriceCell label={t('quarterFinal')} price={tier.quarterFinal} accent={tier.accentText} />
        <PriceCell label={t('semiFinal')} price={tier.semiFinal} accent={tier.accentText} />
        <PriceCell label={t('final')} price={tier.final} accent={tier.accentText} />
      </div>

      {isPremiumVenue && tier.category === 1 && (
        <div className="mt-4 p-3 rounded-xl bg-secondary/10 border border-secondary/20">
          <p className="text-secondary text-sm font-label">
            {t.rich('premiumVenueNote', {
              b: (chunks) => <span className="font-bold">{chunks}</span>,
            })}
          </p>
        </div>
      )}
    </GlassCard>
  )
}

function PriceCell({ label, price, accent }: { label: string; price: string; accent: string }) {
  return (
    <div className="glass-panel rounded-xl border border-white/[0.08] p-3 text-center">
      <p className={`font-mono text-lg ${accent}`}>{price}</p>
      <p className="text-on-surface-variant text-[10px] font-label uppercase tracking-widest mt-1">
        {label}
      </p>
    </div>
  )
}

function StepCard({ step }: { step: HowToBuyStep }) {
  return (
    <GlassCard className="p-6 md:p-8" hover>
      <div className="flex items-start gap-5">
        <div className="shrink-0 w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
          <span className="font-mono text-xl text-primary font-bold">{step.step}</span>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-headline text-xl uppercase tracking-tight">{step.title}</h3>
            <Badge variant={step.variant}>{step.badge}</Badge>
          </div>
          <p className="text-on-surface-variant text-sm leading-relaxed">{step.description}</p>
        </div>
      </div>
    </GlassCard>
  )
}

function TipIcon({ icon }: { icon: string }) {
  const iconMap: Record<string, string> = {
    shield: '\u{1F6E1}️',
    alert: '⚠️',
    id: '\u{1FAAA}',
    accessible: '♿',
  }
  return (
    <span className="text-2xl" role="img" aria-hidden="true">
      {iconMap[icon] ?? 'ℹ️'}
    </span>
  )
}

function VenueCapacityCard({ venue, t }: { venue: Venue; t: Translator }) {
  return (
    <GlassCard className="p-6 md:p-8">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="font-headline text-2xl uppercase tracking-tight">{venue.name}</h3>
          <p className="text-on-surface-variant text-sm mt-1">
            {venue.city}, {venue.state}
          </p>
        </div>
        <Badge variant="primary" size="md">{t('venueBadge')}</Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="glass-panel rounded-xl border border-primary/20 p-5 text-center">
          <p className="font-mono text-3xl text-primary">{venue.capacity.toLocaleString()}</p>
          <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">
            {t('capacity')}
          </p>
        </div>
        <div className="glass-panel rounded-xl border border-white/[0.08] p-5 text-center">
          <p className="font-mono text-2xl text-on-surface">{venue.surface}</p>
          <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">
            {t('surface')}
          </p>
        </div>
        <div className="glass-panel rounded-xl border border-white/[0.08] p-5 text-center">
          <p className="font-mono text-2xl text-on-surface">{venue.roofType}</p>
          <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">
            {t('roof')}
          </p>
        </div>
      </div>

      {venue.hostingRounds.length > 0 && (
        <div className="mt-6">
          <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mb-3">
            {t('hostingRounds')}
          </p>
          <div className="flex flex-wrap gap-2">
            {venue.hostingRounds.map((round) => (
              <span
                key={round}
                className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-label"
              >
                {round}
              </span>
            ))}
          </div>
        </div>
      )}
    </GlassCard>
  )
}

/* ---------- Page ---------- */

export default async function CityTicketsPage({ params }: TicketsPageProps) {
  const { city: slug } = await params
  const city = getCityBySlug(slug)
  if (!city) notFound()

  const t = await getTranslations('cityTicketsPage')

  const venues = getAllVenues()
  const cityVenues = city.venueIds
    .map((id) => venues.find((v) => v.id === id))
    .filter((v): v is Venue => v !== undefined)

  const isPremiumVenue = slug === 'new-york'
  const totalCapacity = cityVenues.reduce((sum, v) => sum + v.capacity, 0)

  const ticketTiers = buildTicketTiers(t)
  const howToBuySteps = buildHowToBuySteps(t)
  const importantTips = buildImportantTips(t)

  const heroVenue =
    cityVenues.length === 1 ? cityVenues[0]?.name : t('heroVenuesInCity', { city: city.name })

  const breadcrumbs = breadcrumbJsonLd([
    { name: t('breadcrumbHome'), url: 'https://kickoracle.com' },
    { name: t('breadcrumbHostCities'), url: 'https://kickoracle.com/cities' },
    { name: city.name, url: `https://kickoracle.com/cities/${slug}` },
    { name: t('breadcrumbTickets'), url: `https://kickoracle.com/cities/${slug}/tickets` },
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />

      {/* Hero */}
      <section className="relative py-24 md:py-36 px-6 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] rounded-full bg-primary/8 blur-[180px]" />
        <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] rounded-full bg-tertiary/6 blur-[160px]" />
        <div className="relative z-10 max-w-[1440px] mx-auto text-center">
          <Badge variant="secondary" size="md">{t('badge')}</Badge>
          <h1 className="font-headline text-5xl md:text-8xl tracking-wide uppercase mt-4 mb-2">
            {city.name} <span className="text-primary">{t('ticketsWord')}</span>
          </h1>
          <p className="text-on-surface-variant text-xl mb-1">
            {t('heroSubtitle')}
          </p>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto mt-3">
            {t('heroDescription', { venue: heroVenue })}
          </p>
          {totalCapacity > 0 && (
            <div className="mt-8 inline-flex items-center gap-2 px-6 py-3 glass-panel rounded-full border border-white/[0.08]">
              <span className="text-on-surface-variant text-sm font-label uppercase tracking-widest">
                {t('totalCapacity')}
              </span>
              <span className="font-mono text-2xl text-primary font-bold">
                {totalCapacity.toLocaleString()}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Main content */}
      <section className="max-w-[1440px] mx-auto px-6 pb-20 space-y-16">

        {/* Venue & Capacity */}
        {cityVenues.length > 0 && (
          <div>
            <SectionHeader className="mb-6">
              {cityVenues.length === 1 ? t('stadium') : t('stadiums')}
            </SectionHeader>
            <div className="space-y-6">
              {cityVenues.map((venue) => (
                <VenueCapacityCard key={venue.id} venue={venue} t={t} />
              ))}
            </div>
          </div>
        )}

        {/* Ticket Categories */}
        <div>
          <SectionHeader className="mb-3">{t('ticketCategories')}</SectionHeader>
          <p className="text-on-surface-variant text-sm mb-8 ml-4 pl-1 max-w-2xl">
            {t('ticketCategoriesDescription')}
          </p>
          <div className="space-y-6">
            {ticketTiers.map((tier) => (
              <TicketTierCard key={tier.category} tier={tier} isPremiumVenue={isPremiumVenue} t={t} />
            ))}
          </div>
        </div>

        {/* How to Buy */}
        <div>
          <SectionHeader className="mb-6">{t('howToBuy')}</SectionHeader>
          <div className="space-y-4">
            {howToBuySteps.map((step) => (
              <StepCard key={step.step} step={step} />
            ))}
          </div>

          {/* CTA */}
          <div className="mt-8 text-center">
            <p className="text-on-surface-variant text-sm">
              {t.rich('ctaText', {
                mono: (chunks) => <span className="font-mono">{chunks}</span>,
              })}
            </p>
          </div>
        </div>

        {/* Important Tips */}
        <div>
          <SectionHeader className="mb-6">{t('importantTips')}</SectionHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {importantTips.map((tip) => (
              <GlassCard key={tip.title} className="p-6" hover>
                <div className="flex items-start gap-4">
                  <div className="shrink-0 mt-0.5">
                    <TipIcon icon={tip.icon} />
                  </div>
                  <div>
                    <h3 className="font-headline text-lg uppercase tracking-tight mb-2">
                      {tip.title}
                    </h3>
                    <p className="text-on-surface-variant text-sm leading-relaxed">
                      {tip.description}
                    </p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Hosting Rounds summary (across all venues) */}
        {cityVenues.some((v) => v.hostingRounds.length > 0) && (
          <div>
            <SectionHeader className="mb-6">{t('tournamentStages')}</SectionHeader>
            <GlassCard className="p-6 md:p-8">
              <p className="text-on-surface-variant text-sm mb-4 leading-relaxed">
                {t('tournamentStagesDescription', { city: city.name })}
              </p>
              <div className="flex flex-wrap gap-3">
                {[...new Set(cityVenues.flatMap((v) => v.hostingRounds))].map((round) => (
                  <span
                    key={round}
                    className="px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-label font-semibold"
                  >
                    {round}
                  </span>
                ))}
              </div>
            </GlassCard>
          </div>
        )}
      </section>

      {/* Bottom navigation */}
      <section className="max-w-[1440px] mx-auto px-6 pb-20">
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href={`/cities/${slug}`}
            className="border border-white/20 text-on-surface px-8 py-3 rounded-2xl font-label font-semibold uppercase tracking-widest hover:bg-white/[0.06] transition-colors"
          >
            {t('cityGuideNav', { city: city.name })}
          </Link>
          <Link
            href="/cities"
            className="border border-white/20 text-on-surface px-8 py-3 rounded-2xl font-label font-semibold uppercase tracking-widest hover:bg-white/[0.06] transition-colors"
          >
            {t('allHostCities')}
          </Link>
          <Link
            href="/schedule"
            className="bg-primary text-on-primary px-8 py-3 rounded-2xl font-label font-bold uppercase tracking-widest hover:scale-105 transition-transform"
          >
            {t('matchSchedule')}
          </Link>
          <Link
            href="/travel"
            className="border border-white/20 text-on-surface px-8 py-3 rounded-2xl font-label font-semibold uppercase tracking-widest hover:bg-white/[0.06] transition-colors"
          >
            {t('travelGuide')}
          </Link>
        </div>
      </section>
    </>
  )
}

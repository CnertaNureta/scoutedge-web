import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import {
  buildOGMeta,
  canonicalForLocale,
  articleJsonLd,
  breadcrumbJsonLd,
  jsonLdGraph,
} from '@/lib/og-utils'
import { buildAlternates } from '@/lib/seo/build-alternates'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'

/** Evergreen explainer — refresh daily so edits propagate without a redeploy. */
export const revalidate = 86400

/** Single source of truth for the model's last methodology review. */
const DATE_PUBLISHED = '2026-04-15'
const DATE_MODIFIED = '2026-05-21'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'methodologyPage' })
  return {
    title: t('title'),
    description: t('description'),
    alternates: buildAlternates(locale, '/methodology'),
    ...buildOGMeta({
      title: t('title'),
      description: t('description'),
      url: canonicalForLocale(locale, '/methodology'),
      locale,
      type: 'article',
    }),
  }
}

/* ───────── The five power-score inputs (mirrors computePowerScore) ───────── */

const POWER_INPUTS: { key: string; weight: string; accent: string }[] = [
  { key: 'fifaRank', weight: '35%', accent: 'text-primary' },
  { key: 'chemistry', weight: '30%', accent: 'text-tertiary' },
  { key: 'morale', weight: '15%', accent: 'text-secondary' },
  { key: 'stability', weight: '10%', accent: 'text-on-surface-variant' },
  { key: 'familiarity', weight: '10%', accent: 'text-on-surface-variant' },
]

/* ───────── Section shell ───────── */

function Section({
  id,
  eyebrow,
  heading,
  children,
}: {
  id: string
  eyebrow: string
  heading: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="max-w-3xl mx-auto px-4 mb-16 scroll-mt-24">
      <span className="font-label text-[10px] font-bold uppercase tracking-[0.25em] text-tertiary">
        {eyebrow}
      </span>
      <h2 className="font-headline text-2xl md:text-3xl font-bold text-on-surface uppercase tracking-tight mt-2 mb-5">
        {heading}
      </h2>
      {children}
    </section>
  )
}

/* ───────── Power-score weight breakdown ───────── */

function WeightTable() {
  const t = useTranslations('methodologyPage')
  return (
    <div className="space-y-3">
      {POWER_INPUTS.map((input) => (
        <div
          key={input.key}
          className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5"
        >
          <div className="flex items-baseline gap-3 sm:w-44 sm:shrink-0">
            <span className={`font-mono text-2xl font-bold ${input.accent} tabular-nums`}>
              {input.weight}
            </span>
            <span className="font-label text-xs font-bold uppercase tracking-widest text-on-surface">
              {t(`inputs.${input.key}.label`)}
            </span>
          </div>
          <p className="font-body text-sm leading-relaxed text-on-surface-variant">
            {t(`inputs.${input.key}.body`)}
          </p>
        </div>
      ))}
    </div>
  )
}

/* ───────── Now vs. tournament-launch honesty grid ───────── */

function StatusGrid() {
  const t = useTranslations('methodologyPage')
  const liveNow = [t('statusLive1'), t('statusLive2'), t('statusLive3')]
  const shipping = [t('statusShipping1'), t('statusShipping2'), t('statusShipping3')]
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="rounded-2xl border border-primary/20 bg-primary/[0.04] p-6">
        <div className="flex items-center gap-2 mb-4">
          <Badge variant="primary">{t('statusLiveBadge')}</Badge>
        </div>
        <p className="font-label text-xs font-bold uppercase tracking-widest text-primary mb-3">
          {t('statusLiveTitle')}
        </p>
        <ul className="space-y-2 font-body text-sm leading-relaxed text-on-surface-variant">
          {liveNow.map((line) => (
            <li key={line}>• {line}</li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6">
        <div className="flex items-center gap-2 mb-4">
          <Badge variant="outline">{t('statusShippingBadge')}</Badge>
        </div>
        <p className="font-label text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-3">
          {t('statusShippingTitle')}
        </p>
        <ul className="space-y-2 font-body text-sm leading-relaxed text-on-surface-variant">
          {shipping.map((line) => (
            <li key={line}>· {line}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/* ───────── Page ───────── */

export default async function MethodologyPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('methodologyPage')
  const url = canonicalForLocale(locale, '/methodology')

  const article = articleJsonLd({
    headline: t('title'),
    description: t('description'),
    url,
    authorName: 'KickOracle Methodology Team',
    datePublished: DATE_PUBLISHED,
    dateModified: DATE_MODIFIED,
    type: 'Article',
  })

  const breadcrumbs = breadcrumbJsonLd([
    { name: 'KickOracle', url: canonicalForLocale(locale, '/') },
    { name: t('badge'), url },
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLdGraph([article, breadcrumbs])),
        }}
      />

      <main className="min-h-screen pb-24">
        {/* ── Hero ── */}
        <section className="relative pt-24 pb-12 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/[0.05] via-transparent to-transparent" />
          <div className="relative max-w-3xl mx-auto px-4 text-center">
            <span className="inline-flex rounded-full bg-tertiary/10 border border-tertiary/20 px-3 py-1 mb-6 text-tertiary font-label text-[10px] font-bold uppercase tracking-[0.2em]">
              {t('badge')}
            </span>
            <h1 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-bold text-on-surface leading-tight tracking-tight mb-5">
              {t('heading')}
            </h1>
            <p className="font-body text-on-surface-variant text-lg leading-relaxed">
              {t('intro')}
            </p>
            <p className="text-on-surface-variant/60 text-xs mt-5">
              {t('lastUpdatedLabel')}{' '}
              <time dateTime={DATE_MODIFIED}>{t('lastUpdatedDate')}</time>
            </p>
          </div>
        </section>

        {/* ── Section nav ── */}
        <nav
          aria-label={t('tocLabel')}
          className="max-w-3xl mx-auto px-4 mb-16"
        >
          <ul className="flex flex-wrap gap-2">
            {[
              { id: 'inputs', label: t('tocInputs') },
              { id: 'chemistry', label: t('tocChemistry') },
              { id: 'updates', label: t('tocUpdates') },
              { id: 'status', label: t('tocStatus') },
              { id: 'limitations', label: t('tocLimitations') },
              { id: 'accuracy', label: t('tocAccuracy') },
            ].map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="inline-flex rounded-full border border-white/[0.1] bg-white/[0.02] px-4 py-1.5 font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant transition-colors hover:border-primary/40 hover:text-on-surface"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* ── Overview ── */}
        <section className="max-w-3xl mx-auto px-4 mb-16">
          <div className="space-y-4 font-body text-base leading-relaxed text-on-surface-variant">
            <p>{t('overviewP1')}</p>
            <p>{t('overviewP2')}</p>
          </div>
        </section>

        {/* ── Data inputs & sources ── */}
        <Section id="inputs" eyebrow={t('inputsEyebrow')} heading={t('inputsHeading')}>
          <p className="font-body text-base leading-relaxed text-on-surface-variant mb-4">
            {t('inputsIntro')}
          </p>
          <p className="font-body text-sm leading-relaxed text-on-surface-variant/80 mb-7">
            {t('inputsSources')}
          </p>
          <h3 className="font-label text-xs font-bold uppercase tracking-widest text-primary mb-4">
            {t('weightsHeading')}
          </h3>
          <WeightTable />
          <p className="font-body text-sm leading-relaxed text-on-surface-variant/80 mt-5">
            {t('weightsNote')}
          </p>
        </Section>

        {/* ── Chemistry Index ── */}
        <Section id="chemistry" eyebrow={t('chemistryEyebrow')} heading={t('chemistryHeading')}>
          <div className="space-y-4 font-body text-base leading-relaxed text-on-surface-variant">
            <p>{t('chemistryP1')}</p>
            <p>{t('chemistryP2')}</p>
          </div>
          <GlassCard className="p-6 mt-6">
            <p className="font-label text-xs font-bold uppercase tracking-widest text-tertiary mb-3">
              {t('chemistrySignalsTitle')}
            </p>
            <ul className="space-y-2 font-body text-sm leading-relaxed text-on-surface-variant">
              <li>• {t('chemistrySignal1')}</li>
              <li>• {t('chemistrySignal2')}</li>
              <li>• {t('chemistrySignal3')}</li>
              <li>• {t('chemistrySignal4')}</li>
            </ul>
          </GlassCard>
        </Section>

        {/* ── How predictions update ── */}
        <Section id="updates" eyebrow={t('updatesEyebrow')} heading={t('updatesHeading')}>
          <div className="space-y-4 font-body text-base leading-relaxed text-on-surface-variant">
            <p>{t('updatesP1')}</p>
            <p>{t('updatesP2')}</p>
          </div>
        </Section>

        {/* ── What's modeled now vs. at launch ── */}
        <Section id="status" eyebrow={t('statusEyebrow')} heading={t('statusHeading')}>
          <p className="font-body text-base leading-relaxed text-on-surface-variant mb-6">
            {t('statusIntro')}
          </p>
          <StatusGrid />
        </Section>

        {/* ── Limitations ── */}
        <Section
          id="limitations"
          eyebrow={t('limitationsEyebrow')}
          heading={t('limitationsHeading')}
        >
          <p className="font-body text-base leading-relaxed text-on-surface-variant mb-4">
            {t('limitationsIntro')}
          </p>
          <ul className="space-y-3 font-body text-sm leading-relaxed text-on-surface-variant list-disc pl-5">
            <li>{t('limitation1')}</li>
            <li>{t('limitation2')}</li>
            <li>{t('limitation3')}</li>
            <li>{t('limitation4')}</li>
          </ul>
        </Section>

        {/* ── Accuracy tracking ── */}
        <Section id="accuracy" eyebrow={t('accuracyEyebrow')} heading={t('accuracyHeading')}>
          <div className="space-y-4 font-body text-base leading-relaxed text-on-surface-variant">
            <p>{t('accuracyP1')}</p>
            <p>{t('accuracyP2')}</p>
          </div>
          <Link
            href="/accuracy"
            className="inline-flex items-center gap-1.5 mt-6 font-label text-xs font-bold uppercase tracking-widest text-primary hover:underline"
          >
            {t('accuracyLink')} &rarr;
          </Link>
        </Section>

        {/* ── CTA ── */}
        <section className="max-w-3xl mx-auto px-4">
          <div className="glass-panel rounded-2xl border border-white/[0.08] p-8 md:p-10 text-center">
            <h2 className="font-headline text-xl md:text-2xl font-bold uppercase tracking-tight mb-3">
              {t('ctaHeading')}
            </h2>
            <p className="font-body text-on-surface-variant text-sm mb-6 max-w-md mx-auto">
              {t('ctaBody')}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/predictions"
                className="inline-block bg-primary text-on-primary font-label text-xs font-bold uppercase tracking-widest px-6 py-3 rounded-full hover:opacity-90 transition-opacity"
              >
                {t('ctaPrimary')} &rarr;
              </Link>
              <Link
                href="/power-rankings"
                className="inline-block border border-white/20 text-on-surface font-label text-xs font-semibold uppercase tracking-widest px-6 py-3 rounded-full hover:bg-white/[0.06] transition-colors"
              >
                {t('ctaSecondary')}
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}

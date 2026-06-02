import type { Metadata } from 'next'
import { Link } from '@/i18n/navigation'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { getAllPlayers, getTeamBySlug } from '@/lib/data-service'
import { buildOGMeta, breadcrumbJsonLd } from '@/lib/og-utils'
import { buildAlternates } from '@/lib/seo/build-alternates'
import { resolvePlayerStatus, STATUS_CONFIG, type PlayerStatus } from '@/lib/player-status'
import Badge from '@/components/ui/Badge'
import GlassCard from '@/components/ui/GlassCard'
import SectionHeader from '@/components/ui/SectionHeader'

export const revalidate = 3600

interface Props {
  params: Promise<{ locale: string; slug: string }>
}

function formatUpdated(iso: string, locale: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' })
}

type Translator = Awaited<ReturnType<typeof getTranslations>>

function buildFaq(
  t: Translator,
  playerName: string,
  teamName: string,
  status: PlayerStatus,
  reason: string,
  updated: string,
  locale: string,
) {
  const answer = STATUS_CONFIG[status]
  return [
    {
      q: t('faqPlayingQuestion', { name: playerName }),
      a: t('faqPlayingAnswer', { label: answer.label, reason }),
    },
    {
      q: t('faqUpdatedQuestion', { name: playerName }),
      a: t('faqUpdatedAnswer', { name: playerName, updated: formatUpdated(updated, locale) }),
    },
    {
      q: t('faqTeamQuestion', { name: playerName }),
      a: t('faqTeamAnswer', { name: playerName, team: teamName }),
    },
  ]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const player = getAllPlayers().find((p) => p.slug === slug)
  if (!player) return {}

  const t = await getTranslations({ locale, namespace: 'playerStatusPage' })
  const team = getTeamBySlug(player.teamSlug)
  const teamName = team?.name ?? player.teamSlug
  const resolved = resolvePlayerStatus(player)
  const status = STATUS_CONFIG[resolved.status]

  const title = t('metaTitle', { name: player.name, label: status.label })
  const description = t('metaDescription', {
    name: player.name,
    team: teamName,
    label: status.label,
    reason: resolved.reason,
    updated: formatUpdated(resolved.updated, locale),
  })
  const alternates = buildAlternates(locale, `/players/is-playing/${slug}`)

  return {
    title,
    description,
    keywords: t('metaKeywords', { name: player.name, team: teamName }),
    alternates,
    ...buildOGMeta({ title, description, url: alternates.canonical, locale }),
  }
}

export default async function IsPlayingPage({ params }: Props) {
  const { locale, slug } = await params
  const player = getAllPlayers().find((p) => p.slug === slug)
  if (!player) notFound()

  const t = await getTranslations('playerStatusPage')
  const team = getTeamBySlug(player.teamSlug)
  const teamName = team?.name ?? player.teamSlug.replace(/-/g, ' ')
  const teamFlag = team?.flag ?? ''
  const resolved = resolvePlayerStatus(player)
  const config = STATUS_CONFIG[resolved.status]
  const url = `https://kickoracle.com/players/is-playing/${slug}`

  const breadcrumbs = breadcrumbJsonLd([
    { name: t('breadcrumbHome'), url: 'https://kickoracle.com' },
    { name: t('breadcrumbPlayers'), url: 'https://kickoracle.com/teams' },
    { name: teamName, url: `https://kickoracle.com/teams/${player.teamSlug}` },
    { name: t('breadcrumbIsPlaying', { name: player.name }), url },
  ])

  const faq = buildFaq(t, player.name, teamName, resolved.status, resolved.reason, resolved.updated, locale)
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }

  const toneRing =
    config.tone === 'positive'
      ? 'ring-green-500/40 bg-green-500/10'
      : config.tone === 'cautious'
        ? 'ring-amber-500/40 bg-amber-500/10'
        : 'ring-red-500/40 bg-red-500/10'

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <section className="relative py-20 md:py-28 px-6 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-primary/8 blur-[180px]" />
        <div className="relative z-10 max-w-[1200px] mx-auto text-center">
          <Badge variant="outline" size="md">{t('badge')}</Badge>
          <h1 className="font-headline text-4xl md:text-7xl tracking-wide uppercase mt-4 mb-4">
            {t('headingLine1', { name: player.name })}<br />{t('headingLine2')}
          </h1>
          <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-full ring-1 ${toneRing} mt-4`}>
            <span className="text-2xl" aria-hidden>{config.emoji}</span>
            <span className="font-headline text-xl uppercase tracking-wide">{config.label}</span>
          </div>
          <p className="text-on-surface-variant text-base mt-4">
            {t('metaLine', {
              flag: teamFlag,
              team: teamName,
              position: player.position,
              age: player.age,
              updated: formatUpdated(resolved.updated, locale),
            })}
          </p>
        </div>
      </section>

      <section className="max-w-[1100px] mx-auto px-6 pb-12">
        <GlassCard className="p-6 md:p-8">
          <SectionHeader className="mb-4">{t('currentStatus')}</SectionHeader>
          <p className="text-on-surface text-lg leading-relaxed mb-4">{resolved.reason}</p>
          <p className="text-on-surface-variant text-sm leading-relaxed">{config.description}</p>
          {resolved.source === 'derived' && (
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-4">
              {t('derivedNote')}
            </p>
          )}
        </GlassCard>
      </section>

      <section className="max-w-[1100px] mx-auto px-6 pb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-panel rounded-xl border border-white/[0.08] p-4 text-center">
            <p className="font-mono text-2xl text-primary">{player.caps}</p>
            <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">{t('caps')}</p>
          </div>
          <div className="glass-panel rounded-xl border border-white/[0.08] p-4 text-center">
            <p className="font-mono text-2xl text-primary">{player.goals}</p>
            <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">{t('goals')}</p>
          </div>
          <div className="glass-panel rounded-xl border border-white/[0.08] p-4 text-center">
            <p className="font-mono text-2xl text-primary">{player.assists}</p>
            <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">{t('assists')}</p>
          </div>
          <div className="glass-panel rounded-xl border border-white/[0.08] p-4 text-center">
            <p className="font-mono text-2xl text-primary">{player.rating.toFixed(1)}</p>
            <p className="text-on-surface-variant text-xs font-label uppercase tracking-widest mt-1">{t('rating')}</p>
          </div>
        </div>
      </section>

      <section className="max-w-[1100px] mx-auto px-6 pb-12">
        <SectionHeader className="mb-6">{t('frequentlyAsked')}</SectionHeader>
        <div className="space-y-4">
          {faq.map((item) => (
            <GlassCard key={item.q} className="p-5 md:p-6">
              <p className="font-label text-sm md:text-base text-on-surface font-semibold mb-2">{item.q}</p>
              <p className="text-on-surface-variant text-sm md:text-base leading-relaxed">{item.a}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      <section className="max-w-[1100px] mx-auto px-6 pb-24">
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href={`/players/${slug}`}
            className="bg-primary text-on-primary px-6 py-3 rounded-2xl font-label font-bold uppercase tracking-widest hover:scale-105 transition-transform"
          >
            {t('fullPlayerProfile')}
          </Link>
          <Link
            href={`/teams/${player.teamSlug}/qualified`}
            className="border border-white/20 text-on-surface px-6 py-3 rounded-2xl font-label font-semibold uppercase tracking-widest hover:bg-white/[0.06] transition-colors"
          >
            {t('teamSquadTracker', { flag: teamFlag, team: teamName })}
          </Link>
          <Link
            href="/power-rankings"
            className="border border-white/20 text-on-surface px-6 py-3 rounded-2xl font-label font-semibold uppercase tracking-widest hover:bg-white/[0.06] transition-colors"
          >
            {t('powerRankings')}
          </Link>
        </div>
      </section>
    </>
  )
}

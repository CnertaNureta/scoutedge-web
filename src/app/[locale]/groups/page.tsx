import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { buildAlternates } from '@/lib/seo/build-alternates'
import { buildOGMeta, canonicalForLocale, itemListJsonLd, jsonLdGraph } from '@/lib/og-utils'
import { getAllGroups, getFixturesByGroup, getTeamBySlug, getTeamsByGroup } from '@/lib/data-service'
import Badge from '@/components/ui/Badge'
import GlassCard from '@/components/ui/GlassCard'
import SectionHeader from '@/components/ui/SectionHeader'

export const revalidate = 3600

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'groupsPage' })
  const title = t('metaTitle')
  const description = t('metaDescription')

  return {
    title,
    description,
    alternates: buildAlternates(locale, '/groups'),
    ...buildOGMeta({
      title,
      description,
      url: canonicalForLocale(locale, '/groups'),
      locale,
    }),
  }
}

function getGroupDifficulty(
  avgRanking: number,
  t: Awaited<ReturnType<typeof getTranslations>>,
): string {
  if (avgRanking <= 15) return t('difficultyElite')
  if (avgRanking <= 30) return t('difficultyHigh')
  if (avgRanking <= 50) return t('difficultyBalanced')
  return t('difficultyOpen')
}

function formatKickoff(utc: string, locale: string): string {
  return new Date(utc).toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

export default async function GroupsIndexPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('groupsPage')

  const groups = getAllGroups()
  const groupCards = groups.map((group) => {
    const teams = getTeamsByGroup(group)
    const fixtures = getFixturesByGroup(group)
    const avgRanking = Math.round(teams.reduce((sum, team) => sum + team.fifaRanking, 0) / teams.length)
    const avgChemistry = Math.round(teams.reduce((sum, team) => sum + team.chemistry, 0) / teams.length)
    const favorite = [...teams].sort((a, b) => a.fifaRanking - b.fifaRanking)[0]
    const firstFixture = fixtures[0]

    return {
      group,
      teams,
      fixtures,
      avgRanking,
      avgChemistry,
      favorite,
      firstFixture,
      difficulty: getGroupDifficulty(avgRanking, t),
    }
  })

  const jsonLd = jsonLdGraph([
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: t('metaTitle'),
      description: t('jsonLdCollectionDescription'),
      numberOfItems: groupCards.length,
    },
    itemListJsonLd(
      groupCards.map((card) => ({
        name: t('groupLabel', { group: card.group }),
        url: canonicalForLocale(locale, `/groups/${card.group.toLowerCase()}`),
        description: card.teams.map((team) => team.name).join(', '),
      })),
      {
        name: t('jsonLdItemListName'),
        description: t('jsonLdItemListDescription'),
        url: canonicalForLocale(locale, '/groups'),
      },
    ),
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="relative px-6 py-16 md:py-20 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="relative z-10 max-w-[1440px] mx-auto">
          <Badge variant="primary" size="md">{t('badge')}</Badge>
          <h1 className="font-headline text-5xl md:text-7xl uppercase tracking-wide text-on-surface mt-5 mb-4">
            {t('heading')}
          </h1>
          <p className="max-w-3xl text-base md:text-lg text-on-surface-variant leading-relaxed">
            {t('intro')}
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <GlassCard className="p-4 text-center">
            <p className="font-mono text-3xl font-bold text-primary">{groups.length}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('statGroups')}</p>
          </GlassCard>
          <GlassCard className="p-4 text-center">
            <p className="font-mono text-3xl font-bold text-secondary">
              {groupCards.reduce((sum, card) => sum + card.teams.length, 0)}
            </p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('statTeams')}</p>
          </GlassCard>
          <GlassCard className="p-4 text-center">
            <p className="font-mono text-3xl font-bold text-tertiary">
              {groupCards.reduce((sum, card) => sum + card.fixtures.length, 0)}
            </p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('statFixtures')}</p>
          </GlassCard>
          <GlassCard className="p-4 text-center">
            <p className="font-mono text-3xl font-bold text-primary">32</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('statAdvance')}</p>
          </GlassCard>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 pb-16">
        <SectionHeader className="mb-8" withRule>
          {t('groupBoard')}
        </SectionHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {groupCards.map((card) => (
            <GlassCard key={card.group} hover className="p-5 md:p-6 h-full">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">
                    {t('groupLabel', { group: card.group })}
                  </p>
                  <h2 className="font-headline text-2xl uppercase tracking-wide text-on-surface">
                    {t('favoriteLeads', { flag: card.favorite.flag, team: card.favorite.name })}
                  </h2>
                </div>
                <Badge variant={card.avgRanking <= 30 ? 'primary' : 'outline'}>{card.difficulty}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-3">
                  <p className="font-mono text-xl font-bold text-primary">{card.avgRanking}</p>
                  <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">{t('avgRank')}</p>
                </div>
                <div className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-3">
                  <p className="font-mono text-xl font-bold text-secondary">{card.avgChemistry}</p>
                  <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">{t('chemistry')}</p>
                </div>
              </div>

              <ul className="space-y-2 mb-5">
                {card.teams.map((team) => (
                  <li key={team.slug}>
                    <Link
                      href={`/teams/${team.slug}`}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2 hover:border-primary/30 hover:bg-white/[0.04] transition-colors"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="text-xl shrink-0">{team.flag}</span>
                        <span className="truncate font-body text-sm text-on-surface">{team.name}</span>
                      </span>
                      <span className="font-mono text-xs text-on-surface-variant">#{team.fifaRanking}</span>
                    </Link>
                  </li>
                ))}
              </ul>

              {card.firstFixture ? (
                <div className="mb-5 rounded-lg border border-white/[0.07] bg-surface-container-low p-3">
                  <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">
                    {t('opens', { date: formatKickoff(card.firstFixture.kickoffUtc, locale) })}
                  </p>
                  <p className="font-body text-sm text-on-surface">
                    {t('fixtureVersus', {
                      home: getTeamBySlug(card.firstFixture.homeTeamSlug)?.name ?? card.firstFixture.homeTeamSlug,
                      away: getTeamBySlug(card.firstFixture.awayTeamSlug)?.name ?? card.firstFixture.awayTeamSlug,
                    })}
                  </p>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/groups/${card.group.toLowerCase()}`}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-primary px-5 py-2 font-label text-xs font-bold uppercase tracking-widest text-on-primary hover:opacity-90 transition-opacity"
                >
                  {t('openGroup')}
                </Link>
                <Link
                  href="/teams/qualified"
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-white/15 px-5 py-2 font-label text-xs font-bold uppercase tracking-widest text-on-surface hover:bg-white/[0.06] transition-colors"
                >
                  {t('qualifiedTeams')}
                </Link>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>
    </>
  )
}

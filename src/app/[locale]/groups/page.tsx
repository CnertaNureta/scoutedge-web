import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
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
  const title = 'World Cup 2026 Groups'
  const description = 'Browse every World Cup 2026 group, team, fixture, and qualification path.'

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

function getGroupDifficulty(avgRanking: number): string {
  if (avgRanking <= 15) return 'Elite'
  if (avgRanking <= 30) return 'High'
  if (avgRanking <= 50) return 'Balanced'
  return 'Open'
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
      difficulty: getGroupDifficulty(avgRanking),
    }
  })

  const jsonLd = jsonLdGraph([
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'World Cup 2026 Groups',
      description: 'All World Cup 2026 groups with teams, fixtures, and qualification context.',
      numberOfItems: groupCards.length,
    },
    itemListJsonLd(
      groupCards.map((card) => ({
        name: `Group ${card.group}`,
        url: canonicalForLocale(locale, `/groups/${card.group.toLowerCase()}`),
        description: card.teams.map((team) => team.name).join(', '),
      })),
      {
        name: 'World Cup 2026 Group Index',
        description: 'Group-stage navigation for World Cup 2026.',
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
          <Badge variant="primary" size="md">Group Stage</Badge>
          <h1 className="font-headline text-5xl md:text-7xl uppercase tracking-wide text-on-surface mt-5 mb-4">
            World Cup 2026 Groups
          </h1>
          <p className="max-w-3xl text-base md:text-lg text-on-surface-variant leading-relaxed">
            Scan every group by favorite, chemistry, opening fixture, and path into the expanded knockout format.
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <GlassCard className="p-4 text-center">
            <p className="font-mono text-3xl font-bold text-primary">{groups.length}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">Groups</p>
          </GlassCard>
          <GlassCard className="p-4 text-center">
            <p className="font-mono text-3xl font-bold text-secondary">
              {groupCards.reduce((sum, card) => sum + card.teams.length, 0)}
            </p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">Teams</p>
          </GlassCard>
          <GlassCard className="p-4 text-center">
            <p className="font-mono text-3xl font-bold text-tertiary">
              {groupCards.reduce((sum, card) => sum + card.fixtures.length, 0)}
            </p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">Fixtures</p>
          </GlassCard>
          <GlassCard className="p-4 text-center">
            <p className="font-mono text-3xl font-bold text-primary">32</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">Advance</p>
          </GlassCard>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 pb-16">
        <SectionHeader className="mb-8" withRule>
          Group Board
        </SectionHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {groupCards.map((card) => (
            <GlassCard key={card.group} hover className="p-5 md:p-6 h-full">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">
                    Group {card.group}
                  </p>
                  <h2 className="font-headline text-2xl uppercase tracking-wide text-on-surface">
                    {card.favorite.flag} {card.favorite.name} leads
                  </h2>
                </div>
                <Badge variant={card.avgRanking <= 30 ? 'primary' : 'outline'}>{card.difficulty}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-3">
                  <p className="font-mono text-xl font-bold text-primary">{card.avgRanking}</p>
                  <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Avg Rank</p>
                </div>
                <div className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-3">
                  <p className="font-mono text-xl font-bold text-secondary">{card.avgChemistry}</p>
                  <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Chemistry</p>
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
                    Opens {formatKickoff(card.firstFixture.kickoffUtc, locale)}
                  </p>
                  <p className="font-body text-sm text-on-surface">
                    {getTeamBySlug(card.firstFixture.homeTeamSlug)?.name ?? card.firstFixture.homeTeamSlug} vs{' '}
                    {getTeamBySlug(card.firstFixture.awayTeamSlug)?.name ?? card.firstFixture.awayTeamSlug}
                  </p>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/groups/${card.group.toLowerCase()}`}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-primary px-5 py-2 font-label text-xs font-bold uppercase tracking-widest text-on-primary hover:opacity-90 transition-opacity"
                >
                  Open Group
                </Link>
                <Link
                  href="/teams/qualified"
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-white/15 px-5 py-2 font-label text-xs font-bold uppercase tracking-widest text-on-surface hover:bg-white/[0.06] transition-colors"
                >
                  Qualified Teams
                </Link>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>
    </>
  )
}

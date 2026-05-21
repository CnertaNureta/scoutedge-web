import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { buildAlternates } from '@/lib/seo/build-alternates'
import { buildOGMeta, canonicalForLocale, itemListJsonLd, jsonLdGraph } from '@/lib/og-utils'
import { getAllTeams, getPlayersByTeam } from '@/lib/data-service'
import { resolvePlayerStatus, type PlayerStatus } from '@/lib/player-status'
import Badge from '@/components/ui/Badge'
import GlassCard from '@/components/ui/GlassCard'
import SectionHeader from '@/components/ui/SectionHeader'

export const revalidate = 3600

type Props = { params: Promise<{ locale: string }> }

const STATUS_PRIORITY: Record<PlayerStatus, number> = {
  confirmed: 0,
  likely: 1,
  doubtful: 2,
  'ruled-out': 3,
  retired: 4,
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const title = 'World Cup 2026 Qualified Teams'
  const description = 'Track World Cup 2026 qualified teams, playoff entries, groups, squad signals, and team pages.'

  return {
    title,
    description,
    alternates: buildAlternates(locale, '/teams/qualified'),
    ...buildOGMeta({
      title,
      description,
      url: canonicalForLocale(locale, '/teams/qualified'),
      locale,
    }),
  }
}

function getSquadCounts(teamSlug: string) {
  return getPlayersByTeam(teamSlug).reduce<Record<PlayerStatus, number>>(
    (acc, player) => {
      acc[resolvePlayerStatus(player).status] += 1
      return acc
    },
    { confirmed: 0, likely: 0, doubtful: 0, 'ruled-out': 0, retired: 0 },
  )
}

export default async function QualifiedTeamsPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)

  const teams = [...getAllTeams()].sort((a, b) => {
    if (a.isPlayoff !== b.isPlayoff) return a.isPlayoff ? 1 : -1
    if (a.group !== b.group) return a.group.localeCompare(b.group)
    return a.fifaRanking - b.fifaRanking
  })
  const qualified = teams.filter((team) => !team.isPlayoff)
  const playoff = teams.filter((team) => team.isPlayoff)
  const groups = [...new Set(teams.map((team) => team.group))].sort()

  const jsonLd = jsonLdGraph([
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'World Cup 2026 Qualified Teams',
      description: 'Qualified teams and playoff entries for the 2026 FIFA World Cup.',
      numberOfItems: teams.length,
    },
    itemListJsonLd(
      teams.map((team) => ({
        name: team.name,
        url: canonicalForLocale(locale, `/teams/${team.slug}/qualified`),
        description: `${team.name} qualification tracker, Group ${team.group}, FIFA rank #${team.fifaRanking}.`,
      })),
      {
        name: 'Qualified Team Trackers',
        description: 'Team-by-team qualification and squad readiness trackers.',
        url: canonicalForLocale(locale, '/teams/qualified'),
      },
    ),
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="relative px-6 py-16 md:py-20 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="relative z-10 max-w-[1440px] mx-auto">
          <Badge variant="primary" size="md">Team Tracker</Badge>
          <h1 className="font-headline text-5xl md:text-7xl uppercase tracking-wide text-on-surface mt-5 mb-4">
            Qualified Teams
          </h1>
          <p className="max-w-3xl text-base md:text-lg text-on-surface-variant leading-relaxed">
            Every confirmed and playoff World Cup 2026 team, grouped with squad-readiness signals and quick links into team dossiers.
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <GlassCard className="p-4 text-center">
            <p className="font-mono text-3xl font-bold text-primary">{qualified.length}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">Qualified</p>
          </GlassCard>
          <GlassCard className="p-4 text-center">
            <p className="font-mono text-3xl font-bold text-tertiary">{playoff.length}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">Playoff</p>
          </GlassCard>
          <GlassCard className="p-4 text-center">
            <p className="font-mono text-3xl font-bold text-secondary">{groups.length}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">Groups</p>
          </GlassCard>
          <GlassCard className="p-4 text-center">
            <p className="font-mono text-3xl font-bold text-primary">48</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">Final Field</p>
          </GlassCard>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 pb-16">
        <SectionHeader className="mb-8" withRule>
          Team Field
        </SectionHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {teams.map((team) => {
            const counts = getSquadCounts(team.slug)
            const alertCount = counts.doubtful + counts['ruled-out']
            const statusEntries = (Object.entries(counts) as Array<[PlayerStatus, number]>)
              .filter(([, count]) => count > 0)
              .sort(([a], [b]) => STATUS_PRIORITY[a] - STATUS_PRIORITY[b])

            return (
              <GlassCard key={team.slug} hover className="p-5 md:p-6 h-full">
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div className="min-w-0">
                    <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">
                      Group {team.group} · FIFA #{team.fifaRanking}
                    </p>
                    <h2 className="flex items-center gap-2 font-headline text-2xl uppercase tracking-wide text-on-surface">
                      <span className="text-3xl shrink-0">{team.flag}</span>
                      <span className="truncate">{team.name}</span>
                    </h2>
                  </div>
                  <Badge variant={team.isPlayoff ? 'tertiary' : 'primary'}>
                    {team.isPlayoff ? 'Playoff' : 'Qualified'}
                  </Badge>
                </div>

                <p className="text-sm text-on-surface-variant leading-relaxed mb-5">
                  {team.keyInsight}
                </p>

                <div className="grid grid-cols-3 gap-3 mb-5">
                  <div className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-3 text-center">
                    <p className="font-mono text-lg font-bold text-primary">{team.chemistry}</p>
                    <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Chem</p>
                  </div>
                  <div className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-3 text-center">
                    <p className="font-mono text-lg font-bold text-secondary">{team.morale}</p>
                    <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Morale</p>
                  </div>
                  <div className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-3 text-center">
                    <p className="font-mono text-lg font-bold text-tertiary">{alertCount}</p>
                    <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Alerts</p>
                  </div>
                </div>

                <div className="mb-5 flex flex-wrap gap-2">
                  {statusEntries.slice(0, 4).map(([status, count]) => (
                    <span
                      key={status}
                      className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 font-label text-[10px] uppercase tracking-widest text-on-surface-variant"
                    >
                      {status.replace('-', ' ')} {count}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href={`/teams/${team.slug}/qualified`}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-primary px-5 py-2 font-label text-xs font-bold uppercase tracking-widest text-on-primary hover:opacity-90 transition-opacity"
                  >
                    Squad Status
                  </Link>
                  <Link
                    href={`/teams/${team.slug}`}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-white/15 px-5 py-2 font-label text-xs font-bold uppercase tracking-widest text-on-surface hover:bg-white/[0.06] transition-colors"
                  >
                    Team Dossier
                  </Link>
                </div>
              </GlassCard>
            )
          })}
        </div>
      </section>
    </>
  )
}

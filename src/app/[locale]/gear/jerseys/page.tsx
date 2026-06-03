import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { getAllTeams } from '@/lib/data-service'
import Badge from '@/components/ui/Badge'
import GlassCard from '@/components/ui/GlassCard'
import SectionHeader from '@/components/ui/SectionHeader'
import { buildAlternates } from '@/lib/seo/build-alternates'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'jerseyListPage' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: buildAlternates(locale, '/gear/jerseys'),
  }
}

export default async function JerseysPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('jerseyListPage')
  const teams = getAllTeams()

  const headingWords = t('heading').split(' ')
  const headingAccent = headingWords.pop()
  const headingLead = headingWords.join(' ')

  return (
    <>
      <section className="relative py-24 md:py-36 px-6 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="relative z-10 max-w-[1440px] mx-auto text-center">
          <Badge variant="secondary" size="md">{t('gearBadge')}</Badge>
          <h1 className="font-headline text-5xl md:text-8xl tracking-wide uppercase mt-4 mb-4">
            {headingLead} <span className="gradient-text">{headingAccent}</span>
          </h1>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto">
            {t('heroDescription')}
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 pb-20">
        <SectionHeader className="mb-10">{t('allTeams')}</SectionHeader>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {teams.map((team) => (
            <Link key={team.slug} href={`/gear/jerseys/${team.slug}`} className="group">
              <GlassCard className="p-4 text-center hover:bg-surface-bright transition-all" hover>
                <span className="text-3xl block mb-2">{team.flag}</span>
                <span className="font-label text-xs uppercase tracking-widest group-hover:text-primary transition-colors">
                  {team.name}
                </span>
              </GlassCard>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

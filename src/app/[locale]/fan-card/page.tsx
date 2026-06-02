import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { buildAlternates } from '@/lib/seo/build-alternates'
import { buildOGMeta } from '@/lib/og-utils'
import { getAllTeams } from '@/lib/data-service'
import FanCardBuilder from './FanCardBuilder'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'fanCardPage' })
  const alternates = buildAlternates(locale, '/fan-card')

  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    keywords: t('metaKeywords'),
    alternates,
    ...buildOGMeta({
      title: t('ogTitle'),
      description: t('ogDescription'),
      url: alternates.canonical,
      locale,
    }),
  }
}

export default async function FanCardPage() {
  const t = await getTranslations('fanCardPage')
  const allTeams = getAllTeams()
    .map((t) => ({ slug: t.slug, name: t.name, flag: t.flag }))
    .sort((a, b) => a.name.localeCompare(b.name))

  return (
    <>
      {/* Hero */}
      <section className="relative py-16 md:py-20 px-6 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] rounded-full bg-primary/8 blur-[180px] animate-float" />
        <div
          className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] rounded-full bg-tertiary/6 blur-[140px] animate-float"
          style={{ animationDelay: '2s' }}
        />

        <div className="relative z-10 max-w-[1440px] mx-auto text-center">
          <span className="inline-flex items-center gap-2 bg-primary/15 text-primary border border-primary/20 font-label font-semibold uppercase tracking-widest rounded-full px-4 py-1 text-xs mb-4">
            {t('heroEyebrow')}
          </span>

          <h1 className="font-headline text-[clamp(2.5rem,8vw,6rem)] leading-[0.9] tracking-wide uppercase mt-4 mb-4">
            <span className="block text-on-surface">{t('heroTitleLine1')}</span>
            <span className="block gradient-text">{t('heroTitleLine2')}</span>
          </h1>

          <p className="text-on-surface-variant text-lg max-w-xl mx-auto">
            {t('heroSubtitle')}
          </p>
        </div>
      </section>

      {/* Builder */}
      <section className="page-container pb-24">
        <FanCardBuilder teams={allTeams} />
      </section>
    </>
  )
}

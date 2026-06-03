import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import Badge from '@/components/ui/Badge'
import GlassCard from '@/components/ui/GlassCard'
import { buildAlternates } from '@/lib/seo/build-alternates'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'gearBallPage' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: buildAlternates(locale, '/gear/ball'),
  }
}

export default async function BallPage() {
  const t = await getTranslations('gearBallPage')
  return (
    <>
      <section className="relative py-24 md:py-36 px-6 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="relative z-10 max-w-[1440px] mx-auto text-center">
          <Badge variant="primary" size="md">{t('badge')}</Badge>
          <h1 className="font-headline text-5xl md:text-8xl tracking-wide uppercase mt-4 mb-4">
            {t('headingPrefix')} <span className="gradient-text">{t('headingHighlight')}</span>
          </h1>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto mb-8">
            {t('intro')}
          </p>
          <Link
            href="/gear/ball/history/2022"
            className="border border-white/20 text-on-surface px-8 py-3 rounded-2xl font-label font-semibold uppercase tracking-widest hover:bg-white/[0.06] transition-colors"
          >
            {t('viewBallHistory')}
          </Link>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 pb-20">
        <GlassCard className="p-6 md:p-8 text-center">
          <p className="text-on-surface-variant leading-relaxed">
            {t('comingSoon')}
          </p>
        </GlassCard>
      </section>
    </>
  )
}

import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { buildAlternates } from '@/lib/seo/build-alternates'
import { Link } from '@/i18n/navigation'
import { buildOGMeta, breadcrumbJsonLd } from '@/lib/og-utils'
import PKBattleApp from '@/components/pk-battle/PKBattleApp'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'playPkBattlePage' })
  const alternates = buildAlternates(locale, '/play/pk-battle')

  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    keywords: t('metaKeywords'),
    alternates,
    ...buildOGMeta({
      title: t('metaTitle'),
      description: t('ogDescription'),
      url: alternates.canonical,
      locale,
    }),
  }
}

export default async function PKBattlePage({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'playPkBattlePage' })
  const jsonLd = breadcrumbJsonLd([
    { name: t('breadcrumbHome'), url: 'https://kickoracle.com' },
    { name: t('breadcrumbFanZone'), url: 'https://kickoracle.com/play' },
    { name: t('breadcrumbPkBattle'), url: 'https://kickoracle.com/play/pk-battle' },
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-center gap-2 text-sm text-on-surface-variant">
          <Link
            href="/play"
            className="hover:text-on-surface transition-colors"
          >
            {t('breadcrumbFanZone')}
          </Link>
          <span>/</span>
          <span>{t('breadcrumbPkBattle')}</span>
        </div>

        <PKBattleApp />
      </main>
    </>
  )
}

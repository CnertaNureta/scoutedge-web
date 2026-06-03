import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import WallpaperGenerator from '@/components/wallpapers/WallpaperGenerator';
import { buildAlternates } from '@/lib/seo/build-alternates'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'gearWallpapersPage' })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    keywords: t('metaKeywords'),
    alternates: buildAlternates(locale, '/gear/wallpapers'),
  }
}

export default async function WallpapersPage() {
  const t = await getTranslations('gearWallpapersPage')
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex items-center gap-2 text-sm text-[#64748b]">
        <Link href="/gear" className="hover:text-[#f1f5f9] transition-colors">{t('breadcrumbGear')}</Link>
        <span>/</span>
        <span>{t('breadcrumbWallpapers')}</span>
      </div>

      <section className="mb-10 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#3b82f6]/30 bg-[#3b82f6]/10 px-4 py-1.5 text-sm font-medium text-[#60a5fa]">
          {t('badge')}
        </div>
        <h1 className="mb-4 font-[var(--font-display)] text-4xl font-black tracking-tight text-[#f1f5f9] sm:text-5xl">
          {t('headingLine1')}
          <br />
          <span className="bg-gradient-to-r from-[#3b82f6] to-[#6366f1] bg-clip-text text-transparent">
            {t('headingLine2')}
          </span>
        </h1>
        <p className="mx-auto max-w-xl text-lg text-[#94a3b8]">
          {t('subtitle')}
        </p>
      </section>

      <WallpaperGenerator />
    </main>
  );
}

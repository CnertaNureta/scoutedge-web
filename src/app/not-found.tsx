import Link from 'next/link'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { routing } from '@/i18n/routing'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('notFound')
  return {
    title: `404 — ${t('heading')} | KickOracle`,
    robots: { index: false, follow: false },
  }
}

/**
 * Global root not-found — rendered when no route matches at all, including
 * paths that escape the [locale] segment. Sits OUTSIDE the locale layout
 * so it has no NextIntlClientProvider; must use plain next/link rather than
 * the i18n Link helper, which calls useLocale() and would throw "No intl
 * context found".
 */
export default async function GlobalNotFound() {
  const t = await getTranslations('notFound')
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col items-center justify-center bg-black text-white px-6 text-center">
        <p className="text-sm uppercase tracking-widest text-white/50 mb-2">404</p>
        <h1 className="text-3xl md:text-5xl font-bold mb-4">{t('heading')}</h1>
        <p className="text-white/70 max-w-md mb-8">
          {t('description')}
        </p>
        <Link
          href={`/${routing.defaultLocale}`}
          className="px-6 py-3 rounded-lg bg-white text-black font-semibold hover:bg-white/90 transition"
        >
          {t('cta')}
        </Link>
      </body>
    </html>
  )
}

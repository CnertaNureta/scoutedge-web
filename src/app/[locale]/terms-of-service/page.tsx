import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { buildAlternates } from '@/lib/seo/build-alternates'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'termsPage' })
  return {
    title: t('heading'),
    description: t('metaDescription'),
    alternates: buildAlternates(locale, '/terms-of-service'),
    robots: { index: false, follow: true },
  }
}

export default async function TermsOfServicePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('termsPage')

  return (
    <div className="max-w-[900px] mx-auto px-6 py-20 pb-32 md:pb-20">
      <h1 className="font-headline text-4xl md:text-5xl font-bold text-on-surface mb-4">
        {t('heading')}
      </h1>
      <p className="text-on-surface-variant mb-12">{t('lastUpdated')}</p>

      <div className="prose prose-invert prose-lg max-w-none text-on-surface-variant [&_h2]:text-on-surface [&_h2]:font-headline [&_h2]:text-2xl [&_h2]:mt-12 [&_h2]:mb-4 [&_h3]:text-on-surface [&_h3]:text-xl [&_h3]:mt-8 [&_h3]:mb-3 [&_p]:leading-relaxed [&_p]:mb-4 [&_ul]:mb-4 [&_li]:mb-2">
        <h2>{t('section1Heading')}</h2>
        <p>{t('agreementBody')}</p>

        <h2>{t('section2Heading')}</h2>
        <p>{t('descriptionBody')}</p>

        <h2>{t('section3Heading')}</h2>
        <p>{t('useContentIntro')}</p>
        <ul>
          <li>{t('useContentNotGuaranteed')}</li>
          <li>{t('useContentNotSoleBasis')}</li>
          <li>{t('useContentNoWarranty')}</li>
        </ul>

        <h2>{t('section4Heading')}</h2>
        <p>{t('ipBody')}</p>
        <p>{t('ipProhibitedIntro')}</p>
        <ul>
          <li>{t('ipNoReproduce')}</li>
          <li>{t('ipNoAutomated')}</li>
          <li>{t('ipNoDerivative')}</li>
        </ul>

        <h2>{t('section5Heading')}</h2>
        <p>{t('conductIntro')}</p>
        <ul>
          <li>{t('conductNoUnlawful')}</li>
          <li>{t('conductNoInterfere')}</li>
          <li>{t('conductNoUnauthorized')}</li>
          <li>{t('conductNoMalicious')}</li>
        </ul>

        <h2>{t('section6Heading')}</h2>
        <p>{t('disclaimerBody')}</p>

        <h2>{t('section7Heading')}</h2>
        <p>{t('liabilityBody')}</p>

        <h2>{t('section8Heading')}</h2>
        <p>{t('thirdPartyBody')}</p>

        <h2>{t('section9Heading')}</h2>
        <p>{t('changesBody')}</p>

        <h2>{t('section10Heading')}</h2>
        <p>{t('governingLawBody')}</p>

        <h2>{t('section11Heading')}</h2>
        <p>{t('contactBody')}</p>
      </div>
    </div>
  )
}

import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { buildAlternates } from '@/lib/seo/build-alternates'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'privacyPage' })
  return {
    title: t('heading'),
    description: t('metaDescription'),
    alternates: buildAlternates(locale, '/privacy-policy'),
    robots: { index: false, follow: true },
  }
}

export default async function PrivacyPolicyPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('privacyPage')

  return (
    <div className="max-w-[900px] mx-auto px-6 py-20 pb-32 md:pb-20">
      <h1 className="font-headline text-4xl md:text-5xl font-bold text-on-surface mb-4">
        {t('heading')}
      </h1>
      <p className="text-on-surface-variant mb-12">{t('lastUpdated')}</p>

      <div className="prose prose-invert prose-lg max-w-none text-on-surface-variant [&_h2]:text-on-surface [&_h2]:font-headline [&_h2]:text-2xl [&_h2]:mt-12 [&_h2]:mb-4 [&_h3]:text-on-surface [&_h3]:text-xl [&_h3]:mt-8 [&_h3]:mb-3 [&_p]:leading-relaxed [&_p]:mb-4 [&_ul]:mb-4 [&_li]:mb-2">
        <h2>{t('section1Heading')}</h2>
        <p>
          {t('introBody')}
        </p>

        <h2>{t('section2Heading')}</h2>
        <h3>{t('autoCollectedHeading')}</h3>
        <p>{t('autoCollectedIntro')}</p>
        <ul>
          <li>{t('autoCollectedBrowser')}</li>
          <li>{t('autoCollectedOs')}</li>
          <li>{t('autoCollectedReferrer')}</li>
          <li>{t('autoCollectedTime')}</li>
          <li>{t('autoCollectedLocation')}</li>
        </ul>

        <h3>{t('analyticsHeading')}</h3>
        <p>
          {t('analyticsBody')}
        </p>

        <h2>{t('section3Heading')}</h2>
        <p>{t('useIntro')}</p>
        <ul>
          <li>{t('useOperate')}</li>
          <li>{t('useImprove')}</li>
          <li>{t('useAnalyze')}</li>
          <li>{t('useAds')}</li>
        </ul>

        <h2>{t('section4Heading')}</h2>
        <p>
          {t.rich('advertisingBody', {
            link: (chunks) => (
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                {chunks}
              </a>
            ),
          })}
        </p>

        <h2>{t('section5Heading')}</h2>
        <p>
          {t('cookiesBody')}
        </p>

        <h2>{t('section6Heading')}</h2>
        <p>
          {t('thirdPartyBody')}
        </p>

        <h2>{t('section7Heading')}</h2>
        <p>
          {t('securityBody')}
        </p>

        <h2>{t('section8Heading')}</h2>
        <p>
          {t('childrenBody')}
        </p>

        <h2>{t('section9Heading')}</h2>
        <p>
          {t('changesBody')}
        </p>

        <h2>{t('section10Heading')}</h2>
        <p>
          {t('contactBody')}
        </p>
      </div>
    </div>
  )
}

import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { buildAlternates } from '@/lib/seo/build-alternates';
import { Link } from '@/i18n/navigation'
import { buildOGMeta, breadcrumbJsonLd } from '@/lib/og-utils';
import QuizApp from '@/components/quiz/QuizApp';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'playQuizPage' });
  const alternates = buildAlternates(locale, '/play/quiz');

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
  };
}

export default async function QuizPage() {
  const t = await getTranslations('playQuizPage');
  const jsonLd = breadcrumbJsonLd([
    { name: 'Home', url: 'https://kickoracle.com' },
    { name: 'Fan Zone', url: 'https://kickoracle.com/play' },
    { name: 'Quiz', url: 'https://kickoracle.com/play/quiz' },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-center gap-2 text-sm text-on-surface-variant">
          <Link href="/play" className="hover:text-on-surface transition-colors">{t('breadcrumbFanZone')}</Link>
          <span>/</span>
          <span>{t('breadcrumbQuiz')}</span>
        </div>

        <QuizApp />
      </main>
    </>
  );
}

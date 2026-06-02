import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { buildAlternates } from '@/lib/seo/build-alternates'
import { Link } from '@/i18n/navigation'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { buildOGMeta, breadcrumbJsonLd } from '@/lib/og-utils'

export const revalidate = 86400

type Props = { params: Promise<{ locale: string }> }

type VisaT = Awaited<ReturnType<typeof getTranslations>>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'travelVisaPage' })
  const alternates = buildAlternates(locale, '/travel/visa')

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

interface VisaCategory {
  title: string
  description: string
  processingTime: string
  cost: string
  validity: string
  requirements: string[]
  tips: string[]
}

function getUsaVisa(t: VisaT): VisaCategory[] {
  return [
    {
      title: t('usa.esta.title'),
      description: t('usa.esta.description'),
      processingTime: t('usa.esta.processingTime'),
      cost: t('usa.esta.cost'),
      validity: t('usa.esta.validity'),
      requirements: [
        t('usa.esta.requirement1'),
        t('usa.esta.requirement2'),
        t('usa.esta.requirement3'),
        t('usa.esta.requirement4'),
      ],
      tips: [t('usa.esta.tip1'), t('usa.esta.tip2'), t('usa.esta.tip3')],
    },
    {
      title: t('usa.b1b2.title'),
      description: t('usa.b1b2.description'),
      processingTime: t('usa.b1b2.processingTime'),
      cost: t('usa.b1b2.cost'),
      validity: t('usa.b1b2.validity'),
      requirements: [
        t('usa.b1b2.requirement1'),
        t('usa.b1b2.requirement2'),
        t('usa.b1b2.requirement3'),
        t('usa.b1b2.requirement4'),
        t('usa.b1b2.requirement5'),
        t('usa.b1b2.requirement6'),
      ],
      tips: [
        t('usa.b1b2.tip1'),
        t('usa.b1b2.tip2'),
        t('usa.b1b2.tip3'),
        t('usa.b1b2.tip4'),
      ],
    },
  ]
}

function getCanadaVisa(t: VisaT): VisaCategory[] {
  return [
    {
      title: t('canada.eta.title'),
      description: t('canada.eta.description'),
      processingTime: t('canada.eta.processingTime'),
      cost: t('canada.eta.cost'),
      validity: t('canada.eta.validity'),
      requirements: [
        t('canada.eta.requirement1'),
        t('canada.eta.requirement2'),
        t('canada.eta.requirement3'),
      ],
      tips: [
        t('canada.eta.tip1'),
        t('canada.eta.tip2'),
        t('canada.eta.tip3'),
      ],
    },
    {
      title: t('canada.visitorVisa.title'),
      description: t('canada.visitorVisa.description'),
      processingTime: t('canada.visitorVisa.processingTime'),
      cost: t('canada.visitorVisa.cost'),
      validity: t('canada.visitorVisa.validity'),
      requirements: [
        t('canada.visitorVisa.requirement1'),
        t('canada.visitorVisa.requirement2'),
        t('canada.visitorVisa.requirement3'),
        t('canada.visitorVisa.requirement4'),
        t('canada.visitorVisa.requirement5'),
        t('canada.visitorVisa.requirement6'),
      ],
      tips: [
        t('canada.visitorVisa.tip1'),
        t('canada.visitorVisa.tip2'),
        t('canada.visitorVisa.tip3'),
      ],
    },
  ]
}

function getMexicoVisa(t: VisaT): VisaCategory[] {
  return [
    {
      title: t('mexico.visaFree.title'),
      description: t('mexico.visaFree.description'),
      processingTime: t('mexico.visaFree.processingTime'),
      cost: t('mexico.visaFree.cost'),
      validity: t('mexico.visaFree.validity'),
      requirements: [
        t('mexico.visaFree.requirement1'),
        t('mexico.visaFree.requirement2'),
        t('mexico.visaFree.requirement3'),
      ],
      tips: [
        t('mexico.visaFree.tip1'),
        t('mexico.visaFree.tip2'),
        t('mexico.visaFree.tip3'),
      ],
    },
    {
      title: t('mexico.touristVisa.title'),
      description: t('mexico.touristVisa.description'),
      processingTime: t('mexico.touristVisa.processingTime'),
      cost: t('mexico.touristVisa.cost'),
      validity: t('mexico.touristVisa.validity'),
      requirements: [
        t('mexico.touristVisa.requirement1'),
        t('mexico.touristVisa.requirement2'),
        t('mexico.touristVisa.requirement3'),
        t('mexico.touristVisa.requirement4'),
        t('mexico.touristVisa.requirement5'),
        t('mexico.touristVisa.requirement6'),
      ],
      tips: [
        t('mexico.touristVisa.tip1'),
        t('mexico.touristVisa.tip2'),
        t('mexico.touristVisa.tip3'),
      ],
    },
  ]
}

function CountrySection({
  t,
  country,
  flag,
  categories,
  bgAccent,
}: {
  t: VisaT
  country: string
  flag: string
  categories: VisaCategory[]
  bgAccent: string
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="text-4xl">{flag}</span>
        <h2 className="font-headline text-3xl uppercase tracking-wide text-on-surface">{country}</h2>
      </div>

      {categories.map((cat) => (
        <GlassCard key={cat.title} className={`p-6 md:p-8 border-l-4 ${bgAccent}`}>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <h3 className="font-headline text-xl text-on-surface">{cat.title}</h3>
          </div>
          <p className="font-body text-on-surface-variant mb-6">{cat.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white/[0.03] rounded-xl p-4">
              <span className="font-label text-xs uppercase tracking-wider text-on-surface-variant block mb-1">{t('processingLabel')}</span>
              <span className="font-mono text-sm text-on-surface">{cat.processingTime}</span>
            </div>
            <div className="bg-white/[0.03] rounded-xl p-4">
              <span className="font-label text-xs uppercase tracking-wider text-on-surface-variant block mb-1">{t('costLabel')}</span>
              <span className="font-mono text-sm text-on-surface">{cat.cost}</span>
            </div>
            <div className="bg-white/[0.03] rounded-xl p-4">
              <span className="font-label text-xs uppercase tracking-wider text-on-surface-variant block mb-1">{t('validityLabel')}</span>
              <span className="font-mono text-sm text-on-surface">{cat.validity}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-label text-xs uppercase tracking-wider text-primary mb-3">{t('requirementsLabel')}</h4>
              <ul className="space-y-2">
                {cat.requirements.map((req) => (
                  <li key={req} className="flex items-start gap-2 font-body text-sm text-on-surface-variant">
                    <span className="text-primary mt-0.5">•</span>
                    {req}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-label text-xs uppercase tracking-wider text-tertiary mb-3">{t('tipsLabel')}</h4>
              <ul className="space-y-2">
                {cat.tips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2 font-body text-sm text-on-surface-variant">
                    <span className="text-tertiary mt-0.5">★</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </GlassCard>
      ))}
    </div>
  )
}

export default async function VisaPage() {
  const t = await getTranslations('travelVisaPage')

  const usaVisa = getUsaVisa(t)
  const canadaVisa = getCanadaVisa(t)
  const mexicoVisa = getMexicoVisa(t)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([
        { name: 'Home', url: 'https://kickoracle.com' },
        { name: 'Travel', url: 'https://kickoracle.com/travel' },
        { name: 'Visa Guide', url: 'https://kickoracle.com/travel/visa' },
      ])) }} />

      {/* Hero */}
      <section className="relative py-20 px-6 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] rounded-full bg-tertiary/6 blur-[140px] animate-float" />
        <div className="absolute bottom-1/4 right-1/3 w-[300px] h-[300px] rounded-full bg-primary/6 blur-[120px] animate-float" style={{ animationDelay: '3s' }} />

        <div className="relative z-10 max-w-[1440px] mx-auto text-center">
          <Badge variant="tertiary">{t('heroBadge')}</Badge>

          <h1 className="font-headline text-[clamp(2.5rem,8vw,6rem)] leading-[0.9] tracking-wide uppercase mt-4 mb-4">
            <span className="block text-on-surface">{t('heroTitle1')}</span>
            <span className="block text-tertiary">{t('heroTitle2')}</span>
          </h1>

          <p className="font-body text-lg text-on-surface-variant max-w-2xl mx-auto mb-8">
            {t('heroDescription')}
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/cities" className="px-5 py-2.5 rounded-xl bg-surface-container-high border border-white/10 font-label text-sm text-on-surface hover:border-white/20 transition-all">
              {t('hostCitiesLink')}
            </Link>
            <Link href="/travel/budget-calculator" className="px-5 py-2.5 rounded-xl bg-surface-container-high border border-white/10 font-label text-sm text-on-surface hover:border-white/20 transition-all">
              {t('budgetCalculatorLink')}
            </Link>
          </div>
        </div>
      </section>

      {/* Important Notice */}
      <section className="max-w-[1440px] mx-auto px-6 pb-8">
        <GlassCard className="p-5 border-l-4 border-l-tertiary">
          <p className="font-body text-sm text-on-surface-variant">
            <strong className="text-tertiary">{t('importantPrefix')}</strong> {t('importantNotice')}
          </p>
        </GlassCard>
      </section>

      {/* Three Countries */}
      <section className="max-w-[1440px] mx-auto px-6 pb-20 space-y-16">
        <CountrySection t={t} country={t('country.unitedStates')} flag="🇺🇸" categories={usaVisa} bgAccent="border-l-primary" />
        <CountrySection t={t} country={t('country.mexico')} flag="🇲🇽" categories={mexicoVisa} bgAccent="border-l-secondary" />
        <CountrySection t={t} country={t('country.canada')} flag="🇨🇦" categories={canadaVisa} bgAccent="border-l-tertiary" />
      </section>

      {/* Multi-Country Tips */}
      <section className="max-w-[1440px] mx-auto px-6 pb-20">
        <GlassCard className="p-8">
          <h2 className="font-headline text-2xl uppercase tracking-wide text-on-surface mb-6">
            {t('multiCountryHeading')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-body text-sm text-on-surface-variant">
            <div>
              <h3 className="font-label text-xs uppercase tracking-wider text-primary mb-2">{t('multiCountryTravelHeading')}</h3>
              <p className="mb-3">
                {t('multiCountryTravelP1')}
              </p>
              <p>
                {t('multiCountryTravelP2')}
              </p>
            </div>
            <div>
              <h3 className="font-label text-xs uppercase tracking-wider text-primary mb-2">{t('keyDatesHeading')}</h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span><strong>{t('keyDate1Strong')}</strong> {t('keyDate1Rest')}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>{t('keyDate2Prefix')} <strong>{t('keyDate2Dates')}</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>{t('keyDate3')}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>{t('keyDate4')}</span>
                </li>
              </ul>
            </div>
          </div>
        </GlassCard>
      </section>
    </>
  )
}

import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { notFound } from 'next/navigation'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import SectionHeader from '@/components/ui/SectionHeader'
import { getCityBySlug } from '@/data/cities-data'
import { buildOGMeta, breadcrumbJsonLd } from '@/lib/og-utils'
import { buildAlternates } from '@/lib/seo/build-alternates'

export const revalidate = 3600

interface FoodPageProps {
  params: Promise<{ locale: string; city: string }>
}

export async function generateMetadata({ params }: FoodPageProps): Promise<Metadata> {
  const { locale, city: slug } = await params
  const city = getCityBySlug(slug)
  if (!city) return {}

  const t = await getTranslations({ locale, namespace: 'cityFoodPage' })
  const title = t('metaTitle', { city: city.name })
  const description = t('metaDescription', {
    city: city.name,
    localSpecialty: city.food.localSpecialty,
    percent: city.food.tipPercentage,
  })
  const alternates = buildAlternates(locale, `/cities/${slug}/food`)

  return {
    title,
    description,
    alternates,
    ...buildOGMeta({ title, description, url: alternates.canonical, locale }),
  }
}

type Translator = Awaited<ReturnType<typeof getTranslations>>

/** Price-tier symbols ($/$$/$$$) are technical glyphs — not translated. */
const PRICE_SYMBOLS: Record<string, string> = {
  budget: '$',
  moderate: '$$',
  expensive: '$$$',
}

function getPriceLabel(level: string, t: Translator): { label: string; symbols: string } {
  const symbols = PRICE_SYMBOLS[level] ?? PRICE_SYMBOLS.moderate
  if (level === 'budget') return { label: t('priceBudget'), symbols }
  if (level === 'expensive') return { label: t('priceExpensive'), symbols }
  return { label: t('priceModerate'), symbols }
}

function getTippingGuide(countryCode: string, percent: number, t: Translator): string {
  if (countryCode === 'MX') return t('tippingGuideMexico', { percent })
  if (countryCode === 'CA') return t('tippingGuideCanada', { percent })
  return t('tippingGuideDefault', { percent })
}

function getDiningTips(countryCode: string, t: Translator): string[] {
  if (countryCode === 'MX') {
    return [t('diningTipMexico1'), t('diningTipMexico2'), t('diningTipMexico3'), t('diningTipMexico4')]
  }
  if (countryCode === 'CA') {
    return [t('diningTipCanada1'), t('diningTipCanada2'), t('diningTipCanada3'), t('diningTipCanada4')]
  }
  return [t('diningTipDefault1'), t('diningTipDefault2'), t('diningTipDefault3'), t('diningTipDefault4')]
}

export default async function CityFoodPage({ params }: FoodPageProps) {
  const { city: slug } = await params
  const city = getCityBySlug(slug)
  if (!city) notFound()

  const t = await getTranslations('cityFoodPage')

  const priceInfo = getPriceLabel(city.food.priceLevel, t)

  const tippingGuide = getTippingGuide(city.countryCode, city.food.tipPercentage, t)
  const diningTips = getDiningTips(city.countryCode, t)

  const breadcrumbs = breadcrumbJsonLd([
    { name: t('breadcrumbHome'), url: 'https://kickoracle.com' },
    { name: t('breadcrumbCities'), url: 'https://kickoracle.com/cities' },
    { name: city.name, url: `https://kickoracle.com/cities/${slug}` },
    { name: t('breadcrumbFood'), url: `https://kickoracle.com/cities/${slug}/food` },
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />

      <section className="relative py-20 md:py-28 px-6 overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="relative z-10 max-w-[1100px] mx-auto text-center">
          <Badge variant="tertiary" size="md">{t('badge')}</Badge>
          <h1 className="font-headline text-4xl md:text-7xl tracking-wide uppercase mt-4 mb-3">
            {city.name} <span className="gradient-text">{t('foodWord')}</span>
          </h1>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto">
            {t('heroSubtitle')}
          </p>
        </div>
      </section>

      <section className="max-w-[1100px] mx-auto px-6 -mt-4 mb-12 relative z-20">
        <div className="grid grid-cols-3 gap-4">
          <GlassCard className="p-5 text-center">
            <p className="font-mono text-3xl text-primary">{priceInfo.symbols}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{priceInfo.label}</p>
          </GlassCard>
          <GlassCard className="p-5 text-center">
            <p className="font-mono text-3xl text-tertiary">{city.food.tipPercentage}%</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('standardTip')}</p>
          </GlassCard>
          <GlassCard className="p-5 text-center">
            <p className="font-mono text-3xl text-on-surface">{city.currency.split(' ')[0]}</p>
            <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{t('currency')}</p>
          </GlassCard>
        </div>
      </section>

      <section className="max-w-[1100px] mx-auto px-6 mb-16">
        <SectionHeader className="mb-6">{t('mustTryLocalSpecialties')}</SectionHeader>
        <GlassCard className="p-6 md:p-8">
          <p className="text-on-surface-variant leading-relaxed">{city.food.localSpecialty}</p>
        </GlassCard>
      </section>

      <section className="max-w-[1100px] mx-auto px-6 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard className="p-6 md:p-8">
            <h3 className="font-headline text-lg uppercase tracking-tight mb-4">{t('tippingGuide')}</h3>
            <p className="text-on-surface-variant text-sm leading-relaxed">{tippingGuide}</p>
          </GlassCard>
          <GlassCard className="p-6 md:p-8">
            <h3 className="font-headline text-lg uppercase tracking-tight mb-4">{t('diningTips')}</h3>
            <ul className="space-y-2">
              {diningTips.map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-on-surface-variant text-sm">
                  <span className="text-primary mt-0.5">●</span>
                  {tip}
                </li>
              ))}
            </ul>
          </GlassCard>
        </div>
      </section>

      <section className="max-w-[1100px] mx-auto px-6 pb-20">
        <div className="flex flex-wrap gap-3 justify-center">
          <Link href={`/cities/${city.slug}`} className="border border-white/20 px-5 py-2 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:bg-white/5 transition-colors">{t('navCityOverview')}</Link>
          <Link href={`/cities/${city.slug}/costs`} className="border border-white/20 px-5 py-2 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:bg-white/5 transition-colors">{t('navCosts')}</Link>
          <Link href={`/cities/${city.slug}/stadium`} className="border border-white/20 px-5 py-2 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:bg-white/5 transition-colors">{t('navStadium')}</Link>
          <Link href={`/cities/${city.slug}/transport`} className="border border-white/20 px-5 py-2 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:bg-white/5 transition-colors">{t('navTransport')}</Link>
        </div>
      </section>
    </>
  )
}

import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'

export type AffiliateSlotId = 'hotel' | 'esim' | 'insurance' | 'tickets' | 'visa' | 'flights'

interface AffiliateSlotProps {
  id: AffiliateSlotId
  placement?: string
  context?: string
  className?: string
  compact?: boolean
}

interface SlotConfig {
  icon: string
  href: string
}

const SLOT_CONFIG: Record<AffiliateSlotId, SlotConfig> = {
  hotel: {
    icon: '🏨',
    href: '#affiliate-hotel',
  },
  esim: {
    icon: '📱',
    href: '#affiliate-esim',
  },
  insurance: {
    icon: '🛡️',
    href: '#affiliate-insurance',
  },
  tickets: {
    icon: '🎟️',
    href: '#affiliate-tickets',
  },
  visa: {
    icon: '🛂',
    href: '#affiliate-visa',
  },
  flights: {
    icon: '✈️',
    href: '#affiliate-flights',
  },
}

export default async function AffiliateSlot({ id, placement, context, className = '', compact = false }: AffiliateSlotProps) {
  const t = await getTranslations('monetizationAffiliateSlot')
  const slot = SLOT_CONFIG[id]
  const title = t(`${id}.title`)
  const pitch = t(`${id}.pitch`)
  const cta = t(`${id}.cta`)

  if (compact) {
    return (
      <Link
        href={slot.href}
        data-affiliate={id}
        data-placement={placement ?? 'default'}
        data-context={context ?? ''}
        className={`inline-flex items-center gap-2 bg-primary/15 text-primary px-4 py-2 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:bg-primary/25 transition-colors ${className}`}
      >
        <span>{slot.icon}</span>
        <span>{cta}</span>
      </Link>
    )
  }

  return (
    <div
      data-affiliate={id}
      data-placement={placement ?? 'default'}
      data-context={context ?? ''}
      className={`glass-panel rounded-2xl border border-white/[0.08] p-6 md:p-7 ${className}`}
    >
      <div className="flex items-start gap-3 mb-3">
        <span className="text-3xl">{slot.icon}</span>
        <div className="flex-1">
          <h3 className="font-headline text-lg uppercase tracking-tight">{title}</h3>
          <p className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">
            {t('sponsoredPlacement')}
          </p>
        </div>
      </div>
      <p className="text-on-surface-variant text-sm leading-relaxed mb-5">{pitch}</p>
      <Link
        href={slot.href}
        className="inline-flex items-center gap-2 bg-primary/15 text-primary px-5 py-2.5 rounded-xl font-label text-xs font-semibold uppercase tracking-widest hover:bg-primary/25 transition-colors"
      >
        {cta} &rarr;
      </Link>
    </div>
  )
}

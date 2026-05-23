'use client'

import { useTranslations } from 'next-intl'
import { PASS_SKUS } from '@/lib/entitlements/pricing'
import type { PricingLadder } from '@/lib/pricing-config'

interface PricingComparisonTableProps {
  ladder: PricingLadder
}

type Cell =
  | { kind: 'check' }
  | { kind: 'none' }
  | { kind: 'text'; key: string }

interface Row {
  featureKey: string
  noteKey?: string
  cells: { entry: Cell; solo: Cell; studio: Cell; syndicate: Cell }
}

interface Section {
  titleKey: string
  rows: Row[]
}

const CHECK: Cell = { kind: 'check' }
const NONE: Cell = { kind: 'none' }
const txt = (key: string): Cell => ({ kind: 'text', key })

function buildSections(ladder: PricingLadder): Section[] {
  const entryDurationKey =
    ladder === 'tournament'
      ? 'values.duration.tournament'
      : 'values.duration.subscription'

  const entryBackfillKey =
    ladder === 'tournament'
      ? 'values.backfill.tournament'
      : 'values.backfill.season'

  return [
    {
      titleKey: 'sections.coverage',
      rows: [
        {
          featureKey: 'rows.matchAnalysis',
          cells: { entry: CHECK, solo: CHECK, studio: CHECK, syndicate: CHECK },
        },
        {
          featureKey: 'rows.teamProfiles',
          cells: { entry: CHECK, solo: CHECK, studio: CHECK, syndicate: CHECK },
        },
        {
          featureKey: 'rows.dailyBriefing',
          cells: { entry: CHECK, solo: CHECK, studio: CHECK, syndicate: CHECK },
        },
        {
          featureKey: 'rows.editorial',
          cells: { entry: CHECK, solo: CHECK, studio: CHECK, syndicate: CHECK },
        },
        {
          featureKey: 'rows.duration',
          cells: {
            entry: txt(entryDurationKey),
            solo: txt('values.duration.subscription'),
            studio: txt('values.duration.subscription'),
            syndicate: txt('values.duration.subscription'),
          },
        },
      ],
    },
    {
      titleKey: 'sections.edgeEngine',
      rows: [
        {
          featureKey: 'rows.modelVsBookmaker',
          noteKey: 'notes.scoutOnly',
          cells: { entry: NONE, solo: CHECK, studio: CHECK, syndicate: CHECK },
        },
        {
          featureKey: 'rows.bestPrice14Books',
          cells: { entry: NONE, solo: CHECK, studio: CHECK, syndicate: CHECK },
        },
        {
          featureKey: 'rows.inPlayAlerts',
          cells: {
            entry: NONE,
            solo: txt('values.inPlay.solo'),
            studio: txt('values.inPlay.studio'),
            syndicate: txt('values.inPlay.syndicate'),
          },
        },
        {
          featureKey: 'rows.bracketSimulator',
          cells: {
            entry: NONE,
            solo: txt('values.bracket.solo'),
            studio: txt('values.bracket.studio'),
            syndicate: txt('values.bracket.syndicate'),
          },
        },
        {
          featureKey: 'rows.scoutReportPlayerIntel',
          cells: { entry: NONE, solo: CHECK, studio: CHECK, syndicate: CHECK },
        },
      ],
    },
    {
      titleKey: 'sections.signalDelivery',
      rows: [
        {
          featureKey: 'rows.telegramWebhook',
          cells: {
            entry: NONE,
            solo: txt('values.channels.solo'),
            studio: txt('values.channels.studio'),
            syndicate: txt('values.channels.syndicate'),
          },
        },
        {
          featureKey: 'rows.slackDiscord',
          cells: { entry: NONE, solo: NONE, studio: NONE, syndicate: CHECK },
        },
        {
          featureKey: 'rows.filterPresets',
          cells: {
            entry: NONE,
            solo: txt('values.presets.solo'),
            studio: txt('values.presets.studio'),
            syndicate: txt('values.presets.syndicate'),
          },
        },
        {
          featureKey: 'rows.apiRateLimit',
          cells: {
            entry: NONE,
            solo: txt('values.rate.solo'),
            studio: txt('values.rate.studio'),
            syndicate: txt('values.rate.syndicate'),
          },
        },
      ],
    },
    {
      titleKey: 'sections.roiTracking',
      rows: [
        {
          featureKey: 'rows.personalRoi',
          cells: { entry: CHECK, solo: CHECK, studio: CHECK, syndicate: CHECK },
        },
        {
          featureKey: 'rows.publicRoi',
          cells: { entry: NONE, solo: CHECK, studio: CHECK, syndicate: CHECK },
        },
        {
          featureKey: 'rows.roiExport',
          cells: {
            entry: NONE,
            solo: txt('values.export.solo'),
            studio: txt('values.export.studio'),
            syndicate: txt('values.export.syndicate'),
          },
        },
      ],
    },
    {
      titleKey: 'sections.scale',
      rows: [
        {
          featureKey: 'rows.seats',
          cells: {
            entry: txt('values.seats.one'),
            solo: txt('values.seats.one'),
            studio: txt('values.seats.three'),
            syndicate: txt('values.seats.ten'),
          },
        },
        {
          featureKey: 'rows.historicalBackfill',
          cells: {
            entry: txt(entryBackfillKey),
            solo: txt('values.backfill.season'),
            studio: txt('values.backfill.studio'),
            syndicate: txt('values.backfill.syndicate'),
          },
        },
        {
          featureKey: 'rows.autoBetWebhook',
          noteKey: 'notes.syndicateOnly',
          cells: { entry: NONE, solo: NONE, studio: NONE, syndicate: CHECK },
        },
      ],
    },
    {
      titleKey: 'sections.support',
      rows: [
        {
          featureKey: 'rows.emailSupport',
          cells: {
            entry: txt('values.support.entry'),
            solo: txt('values.support.solo'),
            studio: txt('values.support.studio'),
            syndicate: txt('values.support.syndicate'),
          },
        },
      ],
    },
  ]
}

function formatUsd(cents: number): string {
  const dollars = cents / 100
  return dollars % 1 === 0
    ? `$${dollars.toLocaleString()}`
    : `$${dollars.toFixed(2)}`
}

type Translator = ReturnType<typeof useTranslations>

export default function PricingComparisonTable({
  ladder,
}: PricingComparisonTableProps) {
  const t = useTranslations('pricingTiers.compare')

  const sections = buildSections(ladder)

  const entryHeader =
    ladder === 'tournament'
      ? {
          titleKey: 'columns.tournament',
          subtitle: t('columns.tournamentPrice', {
            price: formatUsd(PASS_SKUS.tournament_pass.priceCents),
          }),
        }
      : {
          titleKey: 'columns.season',
          subtitle: t('columns.seasonPrice', {
            monthly: formatUsd(PASS_SKUS.season_pass_monthly.priceCents),
            annual: formatUsd(PASS_SKUS.season_pass_annual.priceCents),
          }),
        }

  const soloSubtitle = t('columns.scoutSoloPrice', {
    monthly: formatUsd(PASS_SKUS.scout_pass_solo_monthly.priceCents),
    annual: formatUsd(PASS_SKUS.scout_pass_solo_annual.priceCents),
  })

  const studioSubtitle = t('columns.teamStudioPrice', {
    monthly: formatUsd(PASS_SKUS.scout_pass_studio_monthly.priceCents),
    annual: formatUsd(PASS_SKUS.scout_pass_studio_annual.priceCents),
  })

  const syndicateSubtitle = t('columns.teamSyndicatePrice', {
    monthly: formatUsd(PASS_SKUS.scout_pass_syndicate_monthly.priceCents),
    annual: formatUsd(PASS_SKUS.scout_pass_syndicate_annual.priceCents),
  })

  return (
    <div
      className="mt-6 overflow-x-auto -mx-4 sm:mx-0"
      data-testid="pricing-compare-table-wrapper"
    >
      <table
        className="min-w-[760px] w-full text-sm border-collapse"
        data-testid="pricing-compare-table"
      >
        <caption className="sr-only">{t('a11yCaption')}</caption>
        <thead>
          <tr className="border-b border-outline">
            <th
              scope="col"
              className="py-4 px-4 text-start font-label text-[11px] uppercase tracking-widest text-on-surface-variant font-bold w-1/4"
            >
              {t('columns.feature')}
            </th>
            <ColumnHeader title={t(entryHeader.titleKey)} subtitle={entryHeader.subtitle} />
            <ColumnHeader
              title={t('columns.scoutSolo')}
              subtitle={soloSubtitle}
              highlight
            />
            <ColumnHeader
              title={t('columns.teamStudio')}
              subtitle={studioSubtitle}
            />
            <ColumnHeader
              title={t('columns.teamSyndicate')}
              subtitle={syndicateSubtitle}
            />
          </tr>
        </thead>
        <tbody>
          {sections.map((section) => (
            <SectionGroup key={section.titleKey} section={section} t={t} />
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-xs text-on-surface-variant px-4 sm:px-0 max-w-2xl">
        {t('footnote')}
      </p>
    </div>
  )
}

interface ColumnHeaderProps {
  title: string
  subtitle: string
  highlight?: boolean
}

function ColumnHeader({ title, subtitle, highlight = false }: ColumnHeaderProps) {
  const cellClass = `py-4 px-3 text-start ${highlight ? 'bg-primary/[0.06]' : ''}`
  const titleClass = highlight
    ? 'block text-primary font-headline font-bold'
    : 'block text-on-surface font-headline font-bold'
  return (
    <th scope="col" className={cellClass}>
      <span className={titleClass}>{title}</span>
      <span className="block text-[10px] font-label uppercase tracking-widest text-on-surface-variant font-semibold mt-1">
        {subtitle}
      </span>
    </th>
  )
}

interface SectionGroupProps {
  section: Section
  t: Translator
}

function SectionGroup({ section, t }: SectionGroupProps) {
  return (
    <>
      <tr className="bg-surface-container/30">
        <th
          scope="colgroup"
          colSpan={5}
          className="py-2.5 px-4 text-start text-[11px] font-label uppercase tracking-widest text-tertiary font-bold border-y border-outline/40"
        >
          {t(section.titleKey)}
        </th>
      </tr>
      {section.rows.map((row) => (
        <tr key={row.featureKey} className="border-b border-outline/20">
          <td className="py-3 px-4 align-top text-on-surface">
            <span className="block leading-snug">{t(row.featureKey)}</span>
            {row.noteKey && (
              <span className="block text-[11px] text-on-surface-variant mt-0.5">
                {t(row.noteKey)}
              </span>
            )}
          </td>
          <CellTd value={row.cells.entry} t={t} />
          <CellTd value={row.cells.solo} t={t} highlight />
          <CellTd value={row.cells.studio} t={t} />
          <CellTd value={row.cells.syndicate} t={t} />
        </tr>
      ))}
    </>
  )
}

interface CellTdProps {
  value: Cell
  t: Translator
  highlight?: boolean
}

function CellTd({ value, t, highlight = false }: CellTdProps) {
  const baseClass = `py-3 px-3 align-top text-sm ${highlight ? 'bg-primary/[0.06]' : ''}`

  if (value.kind === 'check') {
    return (
      <td className={baseClass}>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          className={highlight ? 'text-primary' : 'text-on-surface'}
          aria-hidden="true"
        >
          <path
            d="M20 6L9 17L4 12"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="sr-only">{t('values.included')}</span>
      </td>
    )
  }

  if (value.kind === 'none') {
    return (
      <td className={baseClass}>
        <span aria-hidden="true" className="text-on-surface-variant/40">
          —
        </span>
        <span className="sr-only">{t('values.notIncluded')}</span>
      </td>
    )
  }

  return (
    <td className={baseClass}>
      <span
        className={`text-xs leading-snug ${
          highlight ? 'text-on-surface' : 'text-on-surface-variant'
        }`}
      >
        {t(value.key)}
      </span>
    </td>
  )
}

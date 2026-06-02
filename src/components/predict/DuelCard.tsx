'use client'

import React, { useState, useCallback, useId } from 'react'
import { useTranslations } from 'next-intl'
import type { FullPrediction } from '@/lib/prediction-bridge'
import { postDuelSubmit } from '@/lib/prediction-bridge'
import './duel-card.css'

type DuelCardTranslator = ReturnType<typeof useTranslations>

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export type Confidence = 'low' | 'medium' | 'high'
export type Outcome = 'home_win' | 'draw' | 'away_win'

export interface ExistingDuelSubmission {
  user_prediction_id: string
  home_score: number
  away_score: number
  prob_home: number
  prob_draw: number
  prob_away: number
  confidence_level: Confidence
  ai_snapshot: Record<string, unknown>
  locked_until: string // ISO
}

export interface DuelCardProps {
  matchId: string
  userId: string
  aiPrediction: FullPrediction
  kickoffUtc: string // ISO; used for kickoff-lock UI
  existing?: ExistingDuelSubmission
  onSubmitted?: (sub: ExistingDuelSubmission) => void
  className?: string
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function pct(v: number): string {
  return `${Math.round(v * 100)}%`
}

/**
 * Auto-renormalize probabilities so they sum to 1.0.
 * When one slider moves, the remaining two are scaled proportionally.
 * If the remaining two are both 0, they split the remainder equally.
 */
function renorm(
  changed: 'prob_home' | 'prob_draw' | 'prob_away',
  newVal: number,
  current: { prob_home: number; prob_draw: number; prob_away: number },
): { prob_home: number; prob_draw: number; prob_away: number } {
  const clamped = Math.min(1, Math.max(0, newVal))
  const remainder = 1 - clamped

  const keys = ['prob_home', 'prob_draw', 'prob_away'] as const
  const others = keys.filter((k) => k !== changed)

  const otherSum = others.reduce((acc, k) => acc + current[k], 0)

  const updated = { ...current, [changed]: clamped }

  if (otherSum <= 0) {
    // Split remainder equally
    const share = remainder / others.length
    for (const k of others) {
      updated[k] = share
    }
  } else {
    for (const k of others) {
      updated[k] = Math.max(0, (current[k] / otherSum) * remainder)
    }
  }

  return updated
}

function confidenceLabel(c: Confidence, t: DuelCardTranslator): string {
  if (c === 'high') return t('confidenceHigh')
  if (c === 'medium') return t('confidenceMedium')
  return t('confidenceLow')
}

// ---------------------------------------------------------------------------
// Sub-component: probability bar
// ---------------------------------------------------------------------------

interface ProbBarProps {
  probHome: number
  probDraw: number
  probAway: number
  side: 'ai' | 'human'
}

function ProbBar({ probHome, probDraw, probAway, side }: ProbBarProps): React.JSX.Element {
  const t = useTranslations('predictDuelCard')
  const barLabel = t('probBarAriaLabel', {
    side: side === 'ai' ? t('probBarSideAi') : t('probBarSideYour'),
    home: pct(probHome),
    draw: pct(probDraw),
    away: pct(probAway),
  })
  return (
    <div className="duel-probbar">
      <div
        className="duel-probbar-track"
        role="img"
        aria-label={barLabel}
      >
        <span
          className="duel-probbar-seg duel-probbar-seg--home"
          style={{ width: pct(probHome) }}
        />
        <span
          className="duel-probbar-seg duel-probbar-seg--draw"
          style={{ width: pct(probDraw) }}
        />
        <span
          className="duel-probbar-seg duel-probbar-seg--away"
          style={{ width: pct(probAway) }}
        />
      </div>
      <div className="duel-probbar-labels" aria-hidden="true">
        <span>{pct(probHome)}</span>
        <span>{pct(probDraw)}</span>
        <span>{pct(probAway)}</span>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sub-component: locked scoreboard view
// ---------------------------------------------------------------------------

interface ScoreboardProps {
  submission: ExistingDuelSubmission
  aiPrediction: FullPrediction
  matchId: string
  formId: string
}

function Scoreboard({ submission, aiPrediction, matchId, formId }: ScoreboardProps): React.JSX.Element {
  const t = useTranslations('predictDuelCard')
  const confPct = Math.round(
    (submission.confidence_level === 'high'
      ? 0.85
      : submission.confidence_level === 'medium'
        ? 0.65
        : 0.4) * 100,
  )

  return (
    <div className="duel-scoreboard">
      {/* Side-by-side comparison */}
      <div className="duel-sides">
        {/* AI side */}
        <div className="duel-side duel-side--ai">
          <span className="duel-side-label">{t('sideLabelAi')}</span>
          <ProbBar
            probHome={aiPrediction.final_probs.home_win}
            probDraw={aiPrediction.final_probs.draw}
            probAway={aiPrediction.final_probs.away_win}
            side="ai"
          />
        </div>

        <div className="duel-side-divider" aria-hidden="true">{t('sideDivider')}</div>

        {/* Human side */}
        <div className="duel-side duel-side--human">
          <span className="duel-side-label">{t('sideLabelYou')}</span>
          <ProbBar
            probHome={submission.prob_home}
            probDraw={submission.prob_draw}
            probAway={submission.prob_away}
            side="human"
          />
        </div>
      </div>

      {/* User call summary */}
      <div className="duel-user-call" role="note">
        {t('yourCallLabel')}{' '}
        <strong>
          {submission.home_score}–{submission.away_score}
        </strong>{' '}
        {t('confidentNote', { count: confPct })}
      </div>

      {/* Accessible announcement for locked state */}
      <div
        id={formId}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-testid="duel-locked-announcement"
      >
        {t('lockedAnnouncement', {
          matchId,
          date: new Date(submission.locked_until).toLocaleString(),
        })}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

interface FormState {
  home_score: number
  away_score: number
  prob_home: number
  prob_draw: number
  prob_away: number
  confidence_level: Confidence
}

const DEFAULT_FORM: FormState = {
  home_score: 1,
  away_score: 1,
  prob_home: 0.34,
  prob_draw: 0.33,
  prob_away: 0.33,
  confidence_level: 'medium',
}

export function DuelCard({
  matchId,
  userId,
  aiPrediction,
  kickoffUtc,
  existing,
  onSubmitted,
  className = '',
}: DuelCardProps): React.JSX.Element {
  const t = useTranslations('predictDuelCard')
  const uid = useId()
  const formId = `${uid}-form`
  const homeScoreId = `${uid}-home-score`
  const awayScoreId = `${uid}-away-score`
  const probHomeId = `${uid}-prob-home`
  const probDrawId = `${uid}-prob-draw`
  const probAwayId = `${uid}-prob-away`

  const isLocked = existing != null || new Date(kickoffUtc).getTime() <= Date.now()

  const [form, setForm] = useState<FormState>(DEFAULT_FORM)
  const [submission, setSubmission] = useState<ExistingDuelSubmission | undefined>(existing)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Score validation
  const homeScoreValid =
    Number.isInteger(form.home_score) && form.home_score >= 0 && form.home_score <= 9
  const awayScoreValid =
    Number.isInteger(form.away_score) && form.away_score >= 0 && form.away_score <= 9
  const probSum = form.prob_home + form.prob_draw + form.prob_away
  const probSumValid = Math.abs(probSum - 1.0) <= 0.001
  const canSubmit = homeScoreValid && awayScoreValid && probSumValid && !isSubmitting

  // ---- Handlers ----

  const handleScoreChange = useCallback(
    (field: 'home_score' | 'away_score') =>
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = parseInt(e.target.value, 10)
        const val = isNaN(raw) ? 0 : raw
        setForm((prev) => ({ ...prev, [field]: val }))
      },
    [],
  )

  const handleSliderChange = useCallback(
    (field: 'prob_home' | 'prob_draw' | 'prob_away') =>
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVal = parseFloat(e.target.value)
        setForm((prev) => ({
          ...prev,
          ...renorm(field, newVal, prev),
        }))
      },
    [],
  )

  const handleConfidence = useCallback((c: Confidence) => {
    setForm((prev) => ({ ...prev, confidence_level: c }))
  }, [])

  const handleSubmit = useCallback(async () => {
    if (!canSubmit) return
    setIsSubmitting(true)
    setError(null)

    try {
      const response = await postDuelSubmit({
        match_id: matchId,
        user_id: userId,
        home_score: form.home_score,
        away_score: form.away_score,
        prob_home: form.prob_home,
        prob_draw: form.prob_draw,
        prob_away: form.prob_away,
        confidence_level: form.confidence_level,
      })

      // Build local ExistingDuelSubmission from form + server response.
      const sub: ExistingDuelSubmission = {
        user_prediction_id: response.user_prediction_id,
        home_score: form.home_score,
        away_score: form.away_score,
        prob_home: form.prob_home,
        prob_draw: form.prob_draw,
        prob_away: form.prob_away,
        confidence_level: form.confidence_level,
        ai_snapshot: response.ai_snapshot,
        locked_until: kickoffUtc,
      }

      setSubmission(sub)
      onSubmitted?.(sub)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t('submissionFailed')
      setError(message)
    } finally {
      setIsSubmitting(false)
    }
  }, [canSubmit, matchId, userId, form, kickoffUtc, onSubmitted, t])

  // ---- Determine display state ----

  const locked = submission != null || isLocked

  return (
    <article data-testid="prediction-widget" className={`duel-root${className ? ` ${className}` : ''}`}>
      {/* Header */}
      <header className="duel-header">
        <div>
          <p className="duel-versus">🤖 vs 👤</p>
          <p className="duel-match-id">{matchId}</p>
        </div>
        {locked && (
          <span className="duel-lock-badge" aria-label={t('lockBadgeAriaLabel')}>
            {t('lockBadge')}
          </span>
        )}
      </header>

      {/* Body */}
      {locked && submission ? (
        <Scoreboard
          submission={submission}
          aiPrediction={aiPrediction}
          matchId={matchId}
          formId={formId}
        />
      ) : locked && !submission ? (
        /* Kickoff passed but no submission yet — show locked notice */
        <div className="duel-scoreboard">
          <div
            id={formId}
            role="status"
            aria-live="polite"
            aria-atomic="true"
            data-testid="duel-locked-announcement"
          >
            {t('kickedOffNoSubmission')}
          </div>
        </div>
      ) : (
        /* Submit form */
        <form
          id={formId}
          className="duel-form"
          role="form"
          aria-label={t('formAriaLabel')}
          onSubmit={(e) => {
            e.preventDefault()
            void handleSubmit()
          }}
        >
          {/* AI snapshot */}
          <div className="duel-ai-preview" aria-label={t('aiSnapshotAriaLabel')}>
            <span className="duel-ai-preview-label">{t('aiPredictionLabel')}</span>
            <div className="duel-ai-preview-probs" aria-label={t('aiProbabilitiesAriaLabel')}>
              <span data-testid="prediction-home-win-prob">
                {t('home')}
                <strong>{pct(aiPrediction.final_probs.home_win)}</strong>
              </span>
              <span data-testid="prediction-draw-prob">
                {t('draw')}
                <strong>{pct(aiPrediction.final_probs.draw)}</strong>
              </span>
              <span data-testid="prediction-away-win-prob">
                {t('away')}
                <strong>{pct(aiPrediction.final_probs.away_win)}</strong>
              </span>
            </div>
          </div>

          {/* Scores */}
          <fieldset className="duel-form-group">
            <legend>{t('predictedScoreLegend')}</legend>
            <div className="duel-score-inputs">
              <div className="duel-score-field">
                <label htmlFor={homeScoreId}>{t('home')}</label>
                <input
                  id={homeScoreId}
                  type="number"
                  className="duel-score-input duel-score-input--home"
                  min={0}
                  max={9}
                  step={1}
                  value={form.home_score}
                  onChange={handleScoreChange('home_score')}
                  aria-label={t('homeTeamScoreAriaLabel')}
                />
              </div>
              <span className="duel-score-separator" aria-hidden="true">–</span>
              <div className="duel-score-field">
                <label htmlFor={awayScoreId}>{t('away')}</label>
                <input
                  id={awayScoreId}
                  type="number"
                  className="duel-score-input duel-score-input--away"
                  min={0}
                  max={9}
                  step={1}
                  value={form.away_score}
                  onChange={handleScoreChange('away_score')}
                  aria-label={t('awayTeamScoreAriaLabel')}
                />
              </div>
            </div>
          </fieldset>

          {/* Probabilities */}
          <fieldset className="duel-form-group">
            <legend>{t('outcomeProbabilitiesLegend')}</legend>
            <div className="duel-sliders">
              {(
                [
                  { field: 'prob_home', label: t('homeWin'), id: probHomeId },
                  { field: 'prob_draw', label: t('draw'), id: probDrawId },
                  { field: 'prob_away', label: t('awayWin'), id: probAwayId },
                ] as const
              ).map(({ field, label, id }) => (
                <div key={field} className="duel-slider-row">
                  <label htmlFor={id} className="duel-slider-label">
                    {label}
                  </label>
                  <input
                    id={id}
                    type="range"
                    className="duel-slider"
                    min={0}
                    max={1}
                    step={0.01}
                    value={form[field]}
                    onChange={handleSliderChange(field)}
                    aria-label={label}
                    aria-valuetext={pct(form[field])}
                  />
                  <span className="duel-slider-value" aria-hidden="true">
                    {pct(form[field])}
                  </span>
                </div>
              ))}
            </div>
          </fieldset>

          {/* Confidence */}
          <fieldset data-testid="prediction-confidence" className="duel-form-group">
            <legend>{t('confidenceLevelLegend')}</legend>
            <div className="duel-confidence-group" role="radiogroup" aria-label={t('confidenceLevelLegend')}>
              {(['low', 'medium', 'high'] as const).map((c) => (
                <label key={c} className="duel-radio-label">
                  <input
                    type="radio"
                    name={`${uid}-confidence`}
                    value={c}
                    checked={form.confidence_level === c}
                    onChange={() => handleConfidence(c)}
                    aria-label={t('confidenceValueAriaLabel', { level: c })}
                  />
                  {confidenceLabel(c, t)}
                </label>
              ))}
            </div>
          </fieldset>

          {/* Error */}
          {error && (
            <p className="duel-error" role="alert" aria-live="assertive">
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="duel-submit-btn"
            disabled={!canSubmit}
            aria-disabled={!canSubmit}
          >
            {isSubmitting ? (
              <>
                <span className="duel-spinner" aria-hidden="true" />
                {t('submitting')}
              </>
            ) : (
              t('submitPrediction')
            )}
          </button>
        </form>
      )}
    </article>
  )
}

export default DuelCard

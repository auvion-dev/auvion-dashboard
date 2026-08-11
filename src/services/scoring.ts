/**
 * The scoring engine.
 *
 * Projects store *raw* measurements (€, hours, 1–10 ratings). This module is the
 * only place that maps those onto a comparable 0–100 score, so the weighting
 * model can be retuned without touching the database or the UI.
 *
 * Design rules:
 *  - Every dimension normalises to 0–1 with polarity applied, so "higher is
 *    always better" holds downstream and charts need no per-dimension logic.
 *  - Weights sum to exactly 1 (asserted below in development).
 *  - Nothing here throws on messy input: missing or negative numbers clamp
 *    rather than produce NaN, because half-filled projects are the normal case.
 */

import type {
  BenchmarkDelta,
  DimensionDefinition,
  HealthLevel,
  PortfolioSummary,
  Project,
  ProjectScore,
  ScoredDimension,
  ScoreGrade,
  ScoreKey,
} from '../types'
import { CONFIG } from './config'
import { formatCurrency, formatHours, formatNumber, formatPercent } from './format'

// ---------------------------------------------------------------------------
// Tunables
// ---------------------------------------------------------------------------

/**
 * Reference points that define "full marks" for the open-ended dimensions.
 * These are judgement calls about the portfolio's ambition — adjust them here
 * and every score, chart and benchmark updates consistently.
 */
export const SCORING_BOUNDS = {
  /** Monthly hands-on hours at which the effort score bottoms out. */
  effortHoursCap: 120,
  /** Monthly revenue (€) that earns full marks on the revenue dimension. */
  revenueTarget: 5_000,
  /** Monthly ROI ratio that earns full marks (3 = +300 %). */
  roiTarget: 3,
} as const

/** Score thresholds for the coarse grade badge, checked high → low. */
const GRADE_THRESHOLDS: ReadonlyArray<readonly [ScoreGrade, number]> = [
  ['S', 85],
  ['A', 75],
  ['B', 65],
  ['C', 50],
  ['D', 35],
  ['E', 0],
]

/**
 * Health thresholds. Health carries good/bad meaning, so it is the one place
 * allowed to use the reserved status palette — always with an icon + label.
 */
const HEALTH_THRESHOLDS: ReadonlyArray<readonly [HealthLevel, number]> = [
  ['good', 70],
  ['warning', 50],
  ['serious', 30],
  ['critical', 0],
]

// ---------------------------------------------------------------------------
// Dimension definitions
// ---------------------------------------------------------------------------

/**
 * The eight dimensions, in the order they appear everywhere in the UI.
 *
 * Keep this array as the single source of truth: forms, tables, charts and the
 * benchmark all iterate it rather than hard-coding dimension lists.
 */
export const DIMENSIONS: readonly DimensionDefinition[] = [
  {
    key: 'automation',
    label: 'Automatisierungsgrad',
    shortLabel: 'Automat.',
    hint: 'Anteil der Arbeit, der ohne manuelles Zutun läuft.',
    unit: '%',
    weight: 0.15,
    betterWhen: 'high',
    min: 0,
    max: 100,
    step: 1,
    derived: false,
  },
  {
    key: 'effortHours',
    label: 'Aufwand',
    shortLabel: 'Aufwand',
    hint: 'Hands-on-Zeit pro Monat. Weniger ist besser.',
    unit: 'h/Monat',
    weight: 0.1,
    betterWhen: 'low',
    min: 0,
    max: 200,
    step: 1,
    derived: false,
  },
  {
    key: 'revenue',
    label: 'Umsatz',
    shortLabel: 'Umsatz',
    hint: `Brutto-Umsatz pro Monat. Volle Punktzahl ab ${SCORING_BOUNDS.revenueTarget} €.`,
    unit: '€/Monat',
    weight: 0.2,
    betterWhen: 'high',
    min: 0,
    max: 100_000,
    step: 10,
    derived: false,
  },
  {
    key: 'roi',
    label: 'ROI',
    shortLabel: 'ROI',
    hint: 'Wird berechnet: (Umsatz − Kosten) / Kosten pro Monat.',
    unit: '%',
    weight: 0.15,
    betterWhen: 'high',
    min: 0,
    max: 1000,
    step: 1,
    derived: true,
  },
  {
    key: 'scalability',
    label: 'Skalierbarkeit',
    shortLabel: 'Skalier.',
    hint: 'Wachstum ohne proportional mehr Aufwand.',
    unit: '/10',
    weight: 0.12,
    betterWhen: 'high',
    min: 1,
    max: 10,
    step: 1,
    derived: false,
  },
  {
    key: 'competition',
    label: 'Konkurrenz-Intensität',
    shortLabel: 'Konkurrenz',
    hint: 'Wie umkämpft die Nische ist. Weniger ist besser.',
    unit: '/10',
    weight: 0.08,
    betterWhen: 'low',
    min: 1,
    max: 10,
    step: 1,
    derived: false,
  },
  {
    key: 'devPotential',
    label: 'Weiterentwicklungspotential',
    shortLabel: 'Potential',
    hint: 'Spielraum, die Idee auszubauen oder zu produktisieren.',
    unit: '/10',
    weight: 0.1,
    betterWhen: 'high',
    min: 1,
    max: 10,
    step: 1,
    derived: false,
  },
  {
    key: 'futureReadiness',
    label: 'Zukunftsfähigkeit',
    shortLabel: 'Zukunft',
    hint: 'Wie gut das Modell die nächsten Jahre trägt.',
    unit: '/10',
    weight: 0.1,
    betterWhen: 'high',
    min: 1,
    max: 10,
    step: 1,
    derived: false,
  },
]

/** Fast lookup by key. */
export const DIMENSION_BY_KEY: Readonly<Record<ScoreKey, DimensionDefinition>> = Object.freeze(
  Object.fromEntries(DIMENSIONS.map((d) => [d.key, d])) as Record<ScoreKey, DimensionDefinition>,
)

if (import.meta.env?.DEV) {
  const sum = DIMENSIONS.reduce((acc, d) => acc + d.weight, 0)
  if (Math.abs(sum - 1) > 1e-9) {
    // A drifted weight sum silently rescales every score — fail loudly in dev.
    console.error(`[scoring] Dimension weights must sum to 1, got ${sum}.`)
  }
}

// ---------------------------------------------------------------------------
// Numeric helpers
// ---------------------------------------------------------------------------

export const clamp = (value: number, min = 0, max = 1): number =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min

/** Coerces anything user- or DB-shaped into a finite number. */
const num = (value: unknown, fallback = 0): number => {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : fallback
}

/** Maps a 1–10 rating onto 0–1. A rating of 1 scores zero, not 0.1. */
const fromRating = (value: number): number => clamp((num(value, 1) - 1) / 9)

/**
 * Log-scaled normalisation for money.
 *
 * Linear scaling would leave everything below ~10 % of target visually
 * indistinguishable; on a log scale the first few hundred € still register,
 * which matters when most experiments are pre-revenue.
 */
const logScaled = (value: number, target: number): number => {
  const v = Math.max(0, num(value))
  if (target <= 0) return 0
  return clamp(Math.log10(1 + v) / Math.log10(1 + target))
}

// ---------------------------------------------------------------------------
// Derived economics
// ---------------------------------------------------------------------------

/** Monthly profit in €. */
export const profitOf = (project: Project): number =>
  num(project.metrics.revenue) - num(project.metrics.cost)

/**
 * Monthly ROI as a ratio (0.5 = +50 %).
 *
 * With no cost basis ROI is mathematically undefined, so it returns `null` and
 * the dimension falls back to a revenue-only proxy (see `normalizeRoi`).
 */
export const roiOf = (project: Project): number | null => {
  const cost = num(project.metrics.cost)
  if (cost <= 0) return null
  return (num(project.metrics.revenue) - cost) / cost
}

/**
 * Score contribution for ROI.
 *
 * A zero-cost project that earns money is pure margin — the best possible
 * outcome — so it scores full marks. A zero-cost, zero-revenue project scores
 * nothing. Losses clamp to 0 rather than going negative.
 */
const normalizeRoi = (project: Project): number => {
  const roi = roiOf(project)
  if (roi === null) return num(project.metrics.revenue) > 0 ? 1 : 0
  return clamp(roi / SCORING_BOUNDS.roiTarget)
}

/** Effective €/hour of hands-on time, or `null` when no hours are logged. */
export const hourlyRateOf = (project: Project): number | null => {
  const hours = num(project.metrics.effortHours)
  if (hours <= 0) return null
  return profitOf(project) / hours
}

/**
 * Monthly hours valued at the configured rate (`VITE_DEFAULT_HOURLY_RATE`).
 *
 * Cash profit flatters anything that quietly eats evenings, so the detail view
 * also reports profit net of this opportunity cost. It deliberately does *not*
 * feed the score — the score compares projects on their own economics, and
 * mixing in a personal wage assumption would make scores incomparable between
 * two people using different rates.
 */
export const timeCostOf = (project: Project): number =>
  num(project.metrics.effortHours) * CONFIG.defaultHourlyRate

/** Profit after time cost. Negative means the project costs you to run. */
export const netProfitOf = (project: Project): number => profitOf(project) - timeCostOf(project)

/**
 * Months of current profit needed to recoup the up-front spend.
 * `null` when nothing was invested or profit is not positive.
 */
export const breakEvenMonthsOf = (project: Project): number | null => {
  const upfront = num(project.investment?.upfrontCost)
  const profit = profitOf(project)
  if (upfront <= 0 || profit <= 0) return null
  return upfront / profit
}

// ---------------------------------------------------------------------------
// Normalisation
// ---------------------------------------------------------------------------

/** Per-dimension normalisers. Each returns 0–1 with polarity already applied. */
const NORMALIZERS: Record<ScoreKey, (project: Project) => number> = {
  automation: (p) => clamp(num(p.metrics.automation) / 100),
  // Inverted: fewer hours is better.
  effortHours: (p) => 1 - clamp(num(p.metrics.effortHours) / SCORING_BOUNDS.effortHoursCap),
  revenue: (p) => logScaled(num(p.metrics.revenue), SCORING_BOUNDS.revenueTarget),
  roi: normalizeRoi,
  scalability: (p) => fromRating(p.metrics.scalability),
  // Inverted: a crowded niche is a penalty.
  competition: (p) => 1 - fromRating(p.metrics.competition),
  devPotential: (p) => fromRating(p.metrics.devPotential),
  futureReadiness: (p) => fromRating(p.metrics.futureReadiness),
}

/** The raw, human-readable value behind each dimension. */
const rawValueOf = (project: Project, key: ScoreKey): number => {
  if (key === 'roi') {
    const roi = roiOf(project)
    return roi === null ? 0 : roi * 100
  }
  return num(project.metrics[key as keyof Project['metrics']])
}

/** Locale-aware display string for a dimension's raw value. */
const displayValueOf = (project: Project, key: ScoreKey, raw: number): string => {
  switch (key) {
    case 'automation':
      return formatPercent(raw)
    case 'effortHours':
      return formatHours(raw)
    case 'revenue':
      return formatCurrency(raw)
    case 'roi':
      return roiOf(project) === null ? 'keine Kosten' : formatPercent(raw, { signed: true })
    default:
      return `${formatNumber(raw)}/10`
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export const gradeFor = (total: number): ScoreGrade =>
  GRADE_THRESHOLDS.find(([, min]) => total >= min)?.[0] ?? 'E'

export const healthFor = (total: number): HealthLevel =>
  HEALTH_THRESHOLDS.find(([, min]) => total >= min)?.[0] ?? 'critical'

/**
 * Scores a project across all eight dimensions.
 *
 * Pure and cheap — safe to call during render, though the context memoises it
 * per project so list views don't recompute on unrelated state changes.
 */
export const scoreProject = (project: Project): ProjectScore => {
  const dimensions: ScoredDimension[] = DIMENSIONS.map((definition) => {
    const normalized = clamp(NORMALIZERS[definition.key](project))
    const raw = rawValueOf(project, definition.key)
    return {
      ...definition,
      raw,
      normalized,
      points: normalized * definition.weight * 100,
      maxPoints: definition.weight * 100,
      display: displayValueOf(project, definition.key, raw),
    }
  })

  const total = dimensions.reduce((acc, d) => acc + d.points, 0)

  return {
    total: Math.round(total * 10) / 10,
    grade: gradeFor(total),
    health: healthFor(total),
    dimensions,
    profit: profitOf(project),
    roi: roiOf(project),
    hourlyRate: hourlyRateOf(project),
    timeCost: timeCostOf(project),
    netProfit: netProfitOf(project),
    breakEvenMonths: breakEvenMonthsOf(project),
  }
}

/** Normalized 0–1 values keyed by dimension — the shape charts consume. */
export const normalizedProfile = (project: Project): Record<ScoreKey, number> =>
  Object.fromEntries(
    DIMENSIONS.map((d) => [d.key, clamp(NORMALIZERS[d.key](project))]),
  ) as Record<ScoreKey, number>

/** Empty per-dimension record, used as a reduction seed. */
const zeroProfile = (): Record<ScoreKey, number> =>
  Object.fromEntries(DIMENSIONS.map((d) => [d.key, 0])) as Record<ScoreKey, number>

/**
 * Portfolio-wide aggregates.
 *
 * Archived and failed projects are excluded from averages — keeping them would
 * drag the benchmark baseline toward abandoned experiments and make every live
 * project look artificially strong.
 */
export const summarizePortfolio = (projects: Project[]): PortfolioSummary => {
  const live = projects.filter((p) => p.status !== 'archived' && p.status !== 'failed')
  const basis = live.length > 0 ? live : projects

  const dimensionAverages = zeroProfile()
  let scoreSum = 0
  let automationSum = 0

  for (const project of basis) {
    const profile = normalizedProfile(project)
    for (const dimension of DIMENSIONS) {
      dimensionAverages[dimension.key] += profile[dimension.key]
    }
    scoreSum += scoreProject(project).total
    automationSum += num(project.metrics.automation)
  }

  if (basis.length > 0) {
    for (const dimension of DIMENSIONS) {
      dimensionAverages[dimension.key] /= basis.length
    }
  }

  const totalRevenue = basis.reduce((acc, p) => acc + num(p.metrics.revenue), 0)
  const totalCost = basis.reduce((acc, p) => acc + num(p.metrics.cost), 0)
  const totalEffortHours = basis.reduce((acc, p) => acc + num(p.metrics.effortHours), 0)
  const totalProfit = totalRevenue - totalCost

  const topProject =
    basis.length > 0
      ? basis.reduce((best, p) =>
          scoreProject(p).total > scoreProject(best).total ? p : best,
        )
      : null

  return {
    projectCount: projects.length,
    activeCount: projects.filter((p) => p.status === 'active').length,
    totalRevenue,
    totalCost,
    totalProfit,
    totalEffortHours,
    averageScore: basis.length > 0 ? Math.round((scoreSum / basis.length) * 10) / 10 : 0,
    averageAutomation: basis.length > 0 ? automationSum / basis.length : 0,
    portfolioHourlyRate: totalEffortHours > 0 ? totalProfit / totalEffortHours : null,
    dimensionAverages,
    topProject,
    openTodoCount: projects.reduce(
      (acc, p) => acc + p.todos.filter((t) => !t.done).length,
      0,
    ),
  }
}

/**
 * A project's per-dimension deviation from the portfolio baseline.
 * Feeds the diverging bar chart on the benchmark view.
 */
export const benchmarkAgainst = (
  project: Project,
  baseline: Record<ScoreKey, number>,
): BenchmarkDelta[] => {
  const profile = normalizedProfile(project)
  return DIMENSIONS.map((d) => ({
    key: d.key,
    label: d.label,
    shortLabel: d.shortLabel,
    value: profile[d.key],
    baseline: baseline[d.key],
    delta: profile[d.key] - baseline[d.key],
  }))
}

/** Completion ratio (0–1) of a project's todo list. `null` when empty. */
export const todoProgress = (project: Project): number | null => {
  if (project.todos.length === 0) return null
  return project.todos.filter((t) => t.done).length / project.todos.length
}

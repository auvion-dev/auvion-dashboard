/**
 * Locale-aware formatting helpers.
 *
 * `Intl` formatters are comparatively expensive to construct, so they are cached
 * per option set — list views format thousands of values per render pass.
 */

import { CONFIG } from './config'

const formatterCache = new Map<string, Intl.NumberFormat>()

const numberFormatter = (options: Intl.NumberFormatOptions): Intl.NumberFormat => {
  const cacheKey = JSON.stringify(options)
  let formatter = formatterCache.get(cacheKey)
  if (!formatter) {
    formatter = new Intl.NumberFormat(CONFIG.locale, options)
    formatterCache.set(cacheKey, formatter)
  }
  return formatter
}

const safe = (value: number | null | undefined): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : 0

/** Plain number, at most one decimal place. */
export const formatNumber = (value: number | null | undefined, decimals = 1): string =>
  numberFormatter({ maximumFractionDigits: decimals }).format(safe(value))

/**
 * Money. Whole euros by default — cents are noise at portfolio scale — and
 * compacted past 100k so stat tiles never wrap.
 */
export const formatCurrency = (
  value: number | null | undefined,
  options: { compact?: boolean; decimals?: number } = {},
): string => {
  const amount = safe(value)
  const compact = options.compact ?? Math.abs(amount) >= 100_000
  return numberFormatter({
    style: 'currency',
    currency: CONFIG.currency,
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: options.decimals ?? (compact ? 1 : 0),
  }).format(amount)
}

/** Percentage of an already-scaled value (62 → "62 %"). */
export const formatPercent = (
  value: number | null | undefined,
  options: { decimals?: number; signed?: boolean } = {},
): string => {
  const amount = safe(value)
  const formatted = numberFormatter({
    maximumFractionDigits: options.decimals ?? 0,
    signDisplay: options.signed ? 'exceptZero' : 'auto',
  }).format(amount)
  return `${formatted} %`
}

/** Percentage of a 0–1 ratio (0.62 → "62 %"). */
export const formatRatio = (
  value: number | null | undefined,
  options: { decimals?: number; signed?: boolean } = {},
): string => formatPercent(safe(value) * 100, options)

export const formatHours = (value: number | null | undefined): string =>
  `${formatNumber(value, 1)} h`

/** €/hour, or an em dash when no hours are logged. */
export const formatHourlyRate = (value: number | null | undefined): string =>
  value === null || value === undefined ? '—' : `${formatCurrency(value, { decimals: 0 })}/h`

/** Months, phrased for the break-even readout. */
export const formatMonths = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—'
  if (value < 1) return '< 1 Monat'
  const rounded = Math.round(value * 10) / 10
  return `${formatNumber(rounded, 1)} ${rounded === 1 ? 'Monat' : 'Monate'}`
}

const dateFormatter = new Intl.DateTimeFormat(CONFIG.locale, {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

/** Absolute date. Returns an em dash for missing or unparseable input. */
export const formatDate = (iso: string | null | undefined): string => {
  if (!iso) return '—'
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}

const RELATIVE_UNITS: ReadonlyArray<readonly [Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 365 * 24 * 60 * 60 * 1000],
  ['month', 30 * 24 * 60 * 60 * 1000],
  ['week', 7 * 24 * 60 * 60 * 1000],
  ['day', 24 * 60 * 60 * 1000],
  ['hour', 60 * 60 * 1000],
  ['minute', 60 * 1000],
]

const relativeFormatter = new Intl.RelativeTimeFormat(CONFIG.locale, { numeric: 'auto' })

/** Human-friendly "vor 3 Tagen" style timestamp. */
export const formatRelative = (iso: string | null | undefined): string => {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'

  const elapsed = date.getTime() - Date.now()
  for (const [unit, ms] of RELATIVE_UNITS) {
    if (Math.abs(elapsed) >= ms) {
      return relativeFormatter.format(Math.round(elapsed / ms), unit)
    }
  }
  return 'gerade eben'
}

/** Truncates to a hard character budget without cutting mid-word where possible. */
export const truncate = (text: string, max: number): string => {
  if (text.length <= max) return text
  const slice = text.slice(0, max - 1)
  const lastSpace = slice.lastIndexOf(' ')
  return `${(lastSpace > max * 0.6 ? slice.slice(0, lastSpace) : slice).trimEnd()}…`
}

/**
 * Runtime configuration, resolved once from Vite env vars.
 *
 * Only `VITE_`-prefixed variables reach the renderer; main-process settings
 * (database path, tokens) are read in `electron/main.ts` instead. Every value
 * has a working default so the app runs with no `.env` file at all.
 */

const readString = (value: string | undefined, fallback: string): string => {
  const trimmed = value?.trim()
  return trimmed ? trimmed : fallback
}

const readNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

const readBoolean = (value: string | undefined, fallback: boolean): boolean => {
  const normalized = value?.trim().toLowerCase()
  if (normalized === 'true' || normalized === '1') return true
  if (normalized === 'false' || normalized === '0') return false
  return fallback
}

const env = import.meta.env

export const CONFIG = {
  appName: readString(env.VITE_APP_NAME, 'Auvion Dashboard'),

  /** Locale + currency for every number the UI formats. */
  locale: readString(env.VITE_LOCALE, 'de-DE'),
  currency: readString(env.VITE_CURRENCY, 'EUR'),

  /**
   * What an hour of your own time is worth (€/h).
   *
   * Used for the fully-loaded view of a project: cash profit alone flatters
   * anything that quietly eats evenings, so the detail view also shows profit
   * after time cost and compares the achieved €/h against this figure.
   */
  defaultHourlyRate: readNumber(env.VITE_DEFAULT_HOURLY_RATE, 50),

  /** Optional remote sync backend. Empty string means fully offline. */
  apiBaseUrl: readString(env.VITE_API_BASE_URL, ''),

  /** Seed example projects when the database is empty. */
  seedDemoData: readBoolean(env.VITE_SEED_DEMO_DATA, false),

  /** Reserved for future wiring — read here so the surface stays in one place. */
  sentryDsn: readString(env.VITE_SENTRY_DSN, ''),
  posthogKey: readString(env.VITE_POSTHOG_KEY, ''),
} as const

/** True when running inside Electron with the preload bridge available. */
export const isDesktop = (): boolean => typeof window !== 'undefined' && Boolean(window.auvion)

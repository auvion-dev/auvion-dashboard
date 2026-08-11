/**
 * Scoring calculations and tier determination
 * Centralized scoring logic for consistent calculations across components
 */

import { ProjectMetrics, Project } from '../../shared/types';

// Scoring weights (as per specification)
export const SCORING_WEIGHTS = {
  automatisierung: 0.10,
  aufwand: 0.10,
  umsatz: 0.20,
  skalierbarkeit: 0.15,
  konkurrenz: 0.10,
  entwicklungspotential: 0.10,
  zukunftsfaehigkeit: 0.10,
  roi: 0.15,
} as const;

/**
 * Normalize metrics to 0-100 scale for scoring calculation
 */
export const normalizeMetrics = (metrics: ProjectMetrics) => ({
  automatisierung: metrics.automatisierung, // already %
  aufwand: Math.min((metrics.aufwand / 40) * 100, 100), // 40h = 100%
  umsatz: Math.min((metrics.umsatz / 100000) * 100, 100), // €100k = 100%
  skalierbarkeit: (metrics.skalierbarkeit / 10) * 100,
  konkurrenz: (metrics.konkurrenz / 10) * 100,
  entwicklungspotential: (metrics.entwicklungspotential / 10) * 100,
  zukunftsfaehigkeit: (metrics.zukunftsfaehigkeit / 10) * 100,
  roi: metrics.roi, // already %
});

/**
 * Calculate overall score from metrics
 */
export const calculateScore = (metrics: ProjectMetrics): number => {
  const normalized = normalizeMetrics(metrics);

  const score =
    (normalized.automatisierung * SCORING_WEIGHTS.automatisierung) +
    (normalized.aufwand * SCORING_WEIGHTS.aufwand) +
    (normalized.umsatz * SCORING_WEIGHTS.umsatz) +
    (normalized.skalierbarkeit * SCORING_WEIGHTS.skalierbarkeit) +
    (normalized.konkurrenz * SCORING_WEIGHTS.konkurrenz) +
    (normalized.entwicklungspotential * SCORING_WEIGHTS.entwicklungspotential) +
    (normalized.zukunftsfaehigkeit * SCORING_WEIGHTS.zukunftsfaehigkeit) +
    (normalized.roi * SCORING_WEIGHTS.roi);

  return Math.round(Math.min(Math.max(score, 0), 100));
};

/**
 * Determine tier from score
 */
export const getTierFromScore = (score: number): Project['tier'] => {
  if (score >= 75) return 'Skalieren';
  if (score >= 60) return 'Ausbauen';
  if (score >= 40) return 'Beobachten';
  return 'Einstellen';
};

/**
 * Get tier configuration (colors, icons, labels)
 */
export const getTierConfig = (tier: Project['tier']) => {
  const config = {
    'Skalieren': {
      bg: 'green-900/30',
      border: 'green-500/50',
      text: 'green-300',
      icon: '🚀',
      label: 'Skalieren',
      description: 'Hohes Potenzial - sofort ausbauen',
    },
    'Ausbauen': {
      bg: 'yellow-900/30',
      border: 'yellow-500/50',
      text: 'yellow-300',
      icon: '📈',
      label: 'Ausbauen',
      description: 'Gutes Potenzial - gezielt entwickeln',
    },
    'Beobachten': {
      bg: 'gray-900/30',
      border: 'gray-500/50',
      text: 'gray-300',
      icon: '👁️',
      label: 'Beobachten',
      description: 'Neutral - aktuell überwachen',
    },
    'Einstellen': {
      bg: 'red-900/30',
      border: 'red-500/50',
      text: 'red-300',
      icon: '🛑',
      label: 'Einstellen',
      description: 'Niedriges Potenzial - überprüfen',
    },
  } as const;

  return config[tier];
};

/**
 * Get score interpretation text
 */
export const getScoreInterpretation = (score: number): string => {
  if (score >= 75) return '✓ Hervorragend: Projekt hat hohes Potenzial';
  if (score >= 60) return '→ Gut: Projekt im mittleren Spektrum';
  if (score >= 40) return '⚠ Prüfung: Überprüfung der Strategie empfohlen';
  return '✗ Schwach: Kritische Überprüfung erforderlich';
};

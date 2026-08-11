/**
 * Scoring service and tier assignment
 * Real-time score calculation with proper weighting
 */

import { Project, ProjectMetrics } from '../../shared/types';

// Scoring weights per specification
export const SCORING_WEIGHTS = {
  automatisierung: 0.10,   // 10%
  aufwand: 0.10,           // 10%
  umsatz: 0.20,            // 20% (revenue)
  skalierbarkeit: 0.15,    // 15% (scalability)
  konkurrenz: 0.10,        // 10% (competition)
  entwicklungspotential: 0.10, // 10% (dev potential)
  zukunftsfaehigkeit: 0.10,    // 10% (future readiness)
  roi: 0.15,               // 15%
} as const;

// Verify weights sum to 1.0
const weightSum = Object.values(SCORING_WEIGHTS).reduce((a, b) => a + b, 0);
if (Math.abs(weightSum - 1.0) > 0.001) {
  console.warn(`[scoring] Weights sum to ${weightSum}, expected 1.0`);
}

/**
 * Normalize metric to 0-100 scale for scoring
 * Each metric has its own normalization strategy
 */
export const normalizeMetric = (
  key: keyof ProjectMetrics,
  value: number
): number => {
  // Clamp to reasonable bounds
  const clamp = (v: number, min = 0, max = 100): number =>
    Math.min(Math.max(v, min), max);

  switch (key) {
    case 'automatisierung':
      // Already in percentage (0-100)
      return clamp(value, 0, 100) / 100;

    case 'aufwand':
      // Hours per month: normalize inversely (less is better)
      // 40h = 100%, 0h = 0%
      return Math.max(0, 1 - clamp(value / 40, 0, 1));

    case 'umsatz':
      // Revenue in EUR: log scale for better distribution
      // €100k = 100%, €1 = ~10%
      if (value <= 0) return 0;
      return clamp(Math.log10(1 + value) / Math.log10(100001), 0, 1);

    case 'roi':
      // ROI as percentage: normalize to 0-100 range
      // 100% = 100 points
      return clamp(value / 100, 0, 1);

    case 'skalierbarkeit':
    case 'konkurrenz':
    case 'entwicklungspotential':
    case 'zukunftsfaehigkeit':
      // 1-10 ratings: normalize to 0-100
      // 10 = 100, 1 = 0
      return clamp((value - 1) / 9, 0, 1);

    default:
      return 0;
  }
};

/**
 * Calculate overall project score (0-100)
 * Applies weighted scoring across all 8 dimensions
 */
export const calculateProjectScore = (metrics: ProjectMetrics): number => {
  // Normalize each metric
  const normalized: Record<keyof ProjectMetrics, number> = {
    automatisierung: normalizeMetric('automatisierung', metrics.automatisierung),
    aufwand: normalizeMetric('aufwand', metrics.aufwand),
    umsatz: normalizeMetric('umsatz', metrics.umsatz),
    skalierbarkeit: normalizeMetric('skalierbarkeit', metrics.skalierbarkeit),
    konkurrenz: normalizeMetric('konkurrenz', metrics.konkurrenz),
    entwicklungspotential: normalizeMetric('entwicklungspotential', metrics.entwicklungspotential),
    zukunftsfaehigkeit: normalizeMetric('zukunftsfaehigkeit', metrics.zukunftsfaehigkeit),
    roi: normalizeMetric('roi', metrics.roi),
  };

  // Apply weights and sum
  const score =
    (normalized.automatisierung * SCORING_WEIGHTS.automatisierung * 100) +
    (normalized.aufwand * SCORING_WEIGHTS.aufwand * 100) +
    (normalized.umsatz * SCORING_WEIGHTS.umsatz * 100) +
    (normalized.skalierbarkeit * SCORING_WEIGHTS.skalierbarkeit * 100) +
    (normalized.konkurrenz * SCORING_WEIGHTS.konkurrenz * 100) +
    (normalized.entwicklungspotential * SCORING_WEIGHTS.entwicklungspotential * 100) +
    (normalized.zukunftsfaehigkeit * SCORING_WEIGHTS.zukunftsfaehigkeit * 100) +
    (normalized.roi * SCORING_WEIGHTS.roi * 100);

  return Math.round(score * 10) / 10; // Round to 1 decimal place
};

/**
 * Assign tier based on score
 * Scores: 0-3 = Einstellen, 4-5 = Beobachten, 6-7 = Ausbauen, 8-10 = Skalieren
 * (Converted to 0-100 scale)
 */
export const getTierFromScore = (score: number): Project['tier'] => {
  if (score >= 80) return 'Skalieren';    // 8-10 → 80-100
  if (score >= 60) return 'Ausbauen';     // 6-7 → 60-79
  if (score >= 40) return 'Beobachten';   // 4-5 → 40-59
  return 'Einstellen';                     // 0-3 → 0-39
};

/**
 * Get tier description in German
 */
export const getTierDescription = (tier: Project['tier']): string => {
  const descriptions: Record<Project['tier'], string> = {
    'Skalieren': 'Hochwertiges Projekt mit großem Potenzial - aktiv ausbauen und skalieren',
    'Ausbauen': 'Gutes Projekt mit solidem Fundament - schrittweise optimieren',
    'Beobachten': 'Projekt mit Potenzial - regelmäßig überprüfen und optimieren',
    'Einstellen': 'Projekt mit Herausforderungen - überprüfen oder einstellen',
  };
  return descriptions[tier];
};

/**
 * Get tier color for UI display
 */
export const getTierColor = (tier: Project['tier']): string => {
  const colors: Record<Project['tier'], string> = {
    'Skalieren': '#10b981',   // green
    'Ausbauen': '#f59e0b',    // amber/yellow
    'Beobachten': '#64748b',  // slate/gray
    'Einstellen': '#ef4444',  // red
  };
  return colors[tier];
};

/**
 * Get tier emoji
 */
export const getTierEmoji = (tier: Project['tier']): string => {
  const emojis: Record<Project['tier'], string> = {
    'Skalieren': '🚀',
    'Ausbauen': '📈',
    'Beobachten': '👁️',
    'Einstellen': '🛑',
  };
  return emojis[tier];
};

/**
 * Detailed breakdown of score contributions
 */
export interface ScoreBreakdown {
  [key: string]: {
    raw: number;
    normalized: number;
    weight: number;
    contribution: number;
  };
}

export const getScoreBreakdown = (metrics: ProjectMetrics): ScoreBreakdown => {
  const breakdown: ScoreBreakdown = {};

  Object.entries(SCORING_WEIGHTS).forEach(([key, weight]) => {
    const metricKey = key as keyof ProjectMetrics;
    const rawValue = metrics[metricKey];
    const normalized = normalizeMetric(metricKey, rawValue);
    const contribution = normalized * weight * 100;

    breakdown[key] = {
      raw: rawValue,
      normalized,
      weight,
      contribution,
    };
  });

  return breakdown;
};

/**
 * Validate metrics
 */
export const validateMetrics = (metrics: Partial<ProjectMetrics>): string[] => {
  const errors: string[] = [];

  if (typeof metrics.automatisierung !== 'number' || metrics.automatisierung < 0 || metrics.automatisierung > 100) {
    errors.push('Automatisierung muss zwischen 0 und 100 liegen');
  }

  if (typeof metrics.aufwand !== 'number' || metrics.aufwand < 0) {
    errors.push('Aufwand muss >= 0 sein');
  }

  if (typeof metrics.umsatz !== 'number' || metrics.umsatz < 0) {
    errors.push('Umsatz muss >= 0 sein');
  }

  if (typeof metrics.roi !== 'number' || metrics.roi < 0) {
    errors.push('ROI muss >= 0 sein');
  }

  ['skalierbarkeit', 'konkurrenz', 'entwicklungspotential', 'zukunftsfaehigkeit'].forEach(key => {
    const value = metrics[key as keyof ProjectMetrics];
    if (typeof value !== 'number' || value < 1 || value > 10) {
      errors.push(`${key} muss zwischen 1 und 10 liegen`);
    }
  });

  return errors;
};

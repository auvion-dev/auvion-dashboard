/**
 * Scoring panel component
 * 8-dimensional scoring interface with sliders and visual feedback
 */

import React, { useState, useCallback } from 'react';
import { ProjectMetrics } from '../../shared/types';
import { ScoringPanelProps, ScoringDimensionProps } from '../types';

// Scoring weights (as per specification)
const SCORING_WEIGHTS = {
  revenue: 0.20,      // umsatz
  roi: 0.15,          // roi
  scalability: 0.15,  // skalierbarkeit
  automatisierung: 0.10,
  aufwand: 0.10,
  entwicklungspotential: 0.10,
  zukunftsfaehigkeit: 0.10,
  konkurrenz: 0.10,
};

// Calculate overall score from metrics
export const calculateOverallScore = (metrics: ProjectMetrics): number => {
  // Normalize metrics to 0-100 scale
  const normalized = {
    automatisierung: metrics.automatisierung,
    aufwand: Math.min((metrics.aufwand / 40) * 100, 100), // 40h = 100%
    umsatz: Math.min((metrics.umsatz / 100000) * 100, 100), // €100k = 100%
    skalierbarkeit: (metrics.skalierbarkeit / 10) * 100,
    konkurrenz: (metrics.konkurrenz / 10) * 100,
    entwicklungspotential: (metrics.entwicklungspotential / 10) * 100,
    zukunftsfaehigkeit: (metrics.zukunftsfaehigkeit / 10) * 100,
    roi: metrics.roi,
  };

  // Apply weights
  const score =
    (normalized.automatisierung * SCORING_WEIGHTS.automatisierung) +
    (normalized.aufwand * SCORING_WEIGHTS.aufwand) +
    (normalized.umsatz * SCORING_WEIGHTS.revenue) +
    (normalized.skalierbarkeit * SCORING_WEIGHTS.scalability) +
    (normalized.konkurrenz * SCORING_WEIGHTS.automatisierung) +
    (normalized.entwicklungspotential * SCORING_WEIGHTS.entwicklungspotential) +
    (normalized.zukunftsfaehigkeit * SCORING_WEIGHTS.zukunftsfaehigkeit) +
    (normalized.roi * SCORING_WEIGHTS.roi);

  return Math.round(score);
};

// Individual dimension slider component
const ScoringDimension: React.FC<ScoringDimensionProps> = ({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
  readOnly,
}) => {
  // Determine color based on value
  const getColor = (val: number, maxVal: number): string => {
    const percentage = (val / maxVal) * 100;
    if (percentage >= 70) return 'from-green-500 to-green-600';
    if (percentage >= 50) return 'from-yellow-500 to-yellow-600';
    if (percentage >= 30) return 'from-orange-500 to-orange-600';
    return 'from-red-500 to-red-600';
  };

  const color = getColor(value, max);
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-semibold text-slate-300">
          {label}
        </label>
        <span className="text-sm font-bold text-slate-200">
          {value.toFixed(value === Math.round(value) ? 0 : 1)} {unit}
        </span>
      </div>

      {/* Slider */}
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          disabled={readOnly}
          className="w-full h-2 bg-slate-700/50 rounded-lg appearance-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 accent-blue-500"
          style={{
            background: readOnly
              ? undefined
              : `linear-gradient(to right, rgb(59, 130, 246) 0%, rgb(59, 130, 246) ${percentage}%, rgb(51, 65, 85) ${percentage}%, rgb(51, 65, 85) 100%)`
          }}
        />
      </div>

      {/* Progress bar with color feedback */}
      <div className="w-full bg-slate-800/40 rounded-full h-1 overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${color} transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

// Main scoring panel component
const ScoringPanel: React.FC<ScoringPanelProps> = ({ metrics, onChange, readOnly }) => {
  const [expandedInfo, setExpandedInfo] = useState<string | null>(null);

  const handleMetricChange = useCallback(
    (key: keyof ProjectMetrics, value: number) => {
      onChange({
        ...metrics,
        [key]: value,
      });
    },
    [metrics, onChange]
  );

  const overallScore = calculateOverallScore(metrics);

  // Info tooltips for each dimension
  const dimensionInfo: Record<string, string> = {
    automatisierung: 'Prozentsatz der automatisierten Prozesse (0-100%)',
    aufwand: 'Geschätzter monatlicher Aufwand in Stunden',
    umsatz: 'Durchschnittlicher monatlicher Umsatz in Euro',
    skalierbarkeit: 'Skalierungspotential des Projekts (1-10)',
    konkurrenz: 'Wettbewerbsintensität / -druck (1-10)',
    entwicklungspotential: 'Möglichkeit zur Weiterentwicklung (1-10)',
    zukunftsfaehigkeit: 'Zukunftsgerichtetheit der Lösung (1-10)',
    roi: 'Return on Investment in Prozent (0-100%)',
  };

  return (
    <div className="space-y-6">
      {/* Overall score card */}
      <div className="bg-gradient-to-br from-blue-900/30 to-purple-900/30 border border-blue-500/30 rounded-lg p-6 backdrop-blur-sm">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Gesamt-Score
            </h3>
            <p className="text-4xl font-bold text-blue-300">{overallScore}</p>
            <p className="text-xs text-slate-500 mt-1">
              Gewichtet nach Geschäftskritikalität
            </p>
          </div>
          <div className="text-right">
            <div className="text-5xl mb-2">📊</div>
            <p className="text-2xl font-bold text-purple-300">/100</p>
          </div>
        </div>

        {/* Score interpretation */}
        <div className="mt-4 pt-4 border-t border-slate-700/30">
          <p className="text-xs text-slate-400">
            {overallScore >= 70
              ? '✓ Hervorragend: Projekt hat hohes Potenzial'
              : overallScore >= 50
              ? '→ Gut: Projekt im mittleren Spektrum'
              : '⚠ Prüfung: Überprüfung der Strategie empfohlen'}
          </p>
        </div>
      </div>

      {/* Scoring dimensions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Column 1 */}
        <div className="space-y-6">
          <div
            onMouseEnter={() => setExpandedInfo('automatisierung')}
            onMouseLeave={() => setExpandedInfo(null)}
          >
            <ScoringDimension
              label="🤖 Automatisierung"
              value={metrics.automatisierung}
              min={0}
              max={100}
              step={5}
              unit="%"
              onChange={(value) => handleMetricChange('automatisierung', value)}
              readOnly={readOnly}
            />
            {expandedInfo === 'automatisierung' && (
              <p className="text-xs text-slate-400 mt-2 italic">
                {dimensionInfo.automatisierung}
              </p>
            )}
          </div>

          <div
            onMouseEnter={() => setExpandedInfo('aufwand')}
            onMouseLeave={() => setExpandedInfo(null)}
          >
            <ScoringDimension
              label="⏱️ Aufwand"
              value={metrics.aufwand}
              min={0}
              max={100}
              step={1}
              unit="h/Monat"
              onChange={(value) => handleMetricChange('aufwand', value)}
              readOnly={readOnly}
            />
            {expandedInfo === 'aufwand' && (
              <p className="text-xs text-slate-400 mt-2 italic">
                {dimensionInfo.aufwand}
              </p>
            )}
          </div>

          <div
            onMouseEnter={() => setExpandedInfo('umsatz')}
            onMouseLeave={() => setExpandedInfo(null)}
          >
            <ScoringDimension
              label="💰 Umsatz"
              value={metrics.umsatz}
              min={0}
              max={100000}
              step={1000}
              unit="€"
              onChange={(value) => handleMetricChange('umsatz', value)}
              readOnly={readOnly}
            />
            {expandedInfo === 'umsatz' && (
              <p className="text-xs text-slate-400 mt-2 italic">
                {dimensionInfo.umsatz}
              </p>
            )}
          </div>

          <div
            onMouseEnter={() => setExpandedInfo('skalierbarkeit')}
            onMouseLeave={() => setExpandedInfo(null)}
          >
            <ScoringDimension
              label="📈 Skalierbarkeit"
              value={metrics.skalierbarkeit}
              min={1}
              max={10}
              step={0.5}
              unit="/10"
              onChange={(value) => handleMetricChange('skalierbarkeit', value)}
              readOnly={readOnly}
            />
            {expandedInfo === 'skalierbarkeit' && (
              <p className="text-xs text-slate-400 mt-2 italic">
                {dimensionInfo.skalierbarkeit}
              </p>
            )}
          </div>
        </div>

        {/* Column 2 */}
        <div className="space-y-6">
          <div
            onMouseEnter={() => setExpandedInfo('konkurrenz')}
            onMouseLeave={() => setExpandedInfo(null)}
          >
            <ScoringDimension
              label="🏆 Konkurrenz"
              value={metrics.konkurrenz}
              min={1}
              max={10}
              step={0.5}
              unit="/10"
              onChange={(value) => handleMetricChange('konkurrenz', value)}
              readOnly={readOnly}
            />
            {expandedInfo === 'konkurrenz' && (
              <p className="text-xs text-slate-400 mt-2 italic">
                {dimensionInfo.konkurrenz}
              </p>
            )}
          </div>

          <div
            onMouseEnter={() => setExpandedInfo('entwicklungspotential')}
            onMouseLeave={() => setExpandedInfo(null)}
          >
            <ScoringDimension
              label="🚀 Entwicklungspotential"
              value={metrics.entwicklungspotential}
              min={1}
              max={10}
              step={0.5}
              unit="/10"
              onChange={(value) => handleMetricChange('entwicklungspotential', value)}
              readOnly={readOnly}
            />
            {expandedInfo === 'entwicklungspotential' && (
              <p className="text-xs text-slate-400 mt-2 italic">
                {dimensionInfo.entwicklungspotential}
              </p>
            )}
          </div>

          <div
            onMouseEnter={() => setExpandedInfo('zukunftsfaehigkeit')}
            onMouseLeave={() => setExpandedInfo(null)}
          >
            <ScoringDimension
              label="🔮 Zukunftsfähigkeit"
              value={metrics.zukunftsfaehigkeit}
              min={1}
              max={10}
              step={0.5}
              unit="/10"
              onChange={(value) => handleMetricChange('zukunftsfaehigkeit', value)}
              readOnly={readOnly}
            />
            {expandedInfo === 'zukunftsfaehigkeit' && (
              <p className="text-xs text-slate-400 mt-2 italic">
                {dimensionInfo.zukunftsfaehigkeit}
              </p>
            )}
          </div>

          <div
            onMouseEnter={() => setExpandedInfo('roi')}
            onMouseLeave={() => setExpandedInfo(null)}
          >
            <ScoringDimension
              label="💹 ROI"
              value={metrics.roi}
              min={0}
              max={100}
              step={5}
              unit="%"
              onChange={(value) => handleMetricChange('roi', value)}
              readOnly={readOnly}
            />
            {expandedInfo === 'roi' && (
              <p className="text-xs text-slate-400 mt-2 italic">
                {dimensionInfo.roi}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Weight info */}
      {!readOnly && (
        <div className="bg-slate-800/40 border border-slate-700/40 rounded-lg p-4">
          <p className="text-xs text-slate-400 font-semibold uppercase mb-3">Gewichtung</p>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>Umsatz: <span className="font-bold text-blue-300">20%</span></div>
            <div>ROI: <span className="font-bold text-blue-300">15%</span></div>
            <div>Skalierbarkeit: <span className="font-bold text-blue-300">15%</span></div>
            <div>Andere: <span className="font-bold text-blue-300">10% je</span></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScoringPanel;
export { ScoringDimension };

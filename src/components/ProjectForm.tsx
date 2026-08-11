/**
 * Project creation/edit form component
 * Handles project metadata and metric inputs with real-time scoring
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Project, ProjectMetrics } from '../../shared/types';
import { calculateScore, getTierFromScore } from '../services/scoring-engine';
import ScoringPanel from './ScoringPanel';

export interface ProjectFormData {
  name: string;
  description: string;
  metrics: ProjectMetrics;
  status: 'active' | 'archived' | 'paused';
  tags: string[];
  notes: string;
}

interface ProjectFormProps {
  initialProject?: Project;
  onSubmit: (data: ProjectFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const ProjectForm: React.FC<ProjectFormProps> = ({
  initialProject,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState<ProjectFormData>({
    name: initialProject?.name || '',
    description: initialProject?.description || '',
    metrics: initialProject?.metrics || getDefaultMetrics(),
    status: initialProject?.status || 'active',
    tags: initialProject?.tags || [],
    notes: initialProject?.notes || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Calculate score in real-time
  const calculatedScore = useMemo(() => calculateScore(formData.metrics), [formData.metrics]);
  const calculatedTier = useMemo(() => getTierFromScore(calculatedScore), [calculatedScore]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'tags' 
        ? value.split(',').map(t => t.trim()).filter(Boolean) 
        : value,
    }));

    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleMetricsChange = (metrics: ProjectMetrics) => {
    setFormData(prev => ({
      ...prev,
      metrics,
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Projektname ist erforderlich';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Beschreibung ist erforderlich';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setSubmitting(true);
      await onSubmit(formData);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Information */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6 space-y-4">
        <h3 className="text-lg font-semibold text-white">Grundinformationen</h3>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Projektname *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="z.B. Dashboard-Automatisierung"
            className={`w-full bg-slate-700/50 border rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none transition-colors ${
              errors.name
                ? 'border-red-500/50 focus:border-red-500/70'
                : 'border-slate-600/50 focus:border-blue-500/50'
            }`}
          />
          {errors.name && <p className="text-red-300 text-sm mt-1">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Beschreibung *
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Detaillierte Beschreibung des Projekts..."
            rows={3}
            className={`w-full bg-slate-700/50 border rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none transition-colors resize-none ${
              errors.description
                ? 'border-red-500/50 focus:border-red-500/70'
                : 'border-slate-600/50 focus:border-blue-500/50'
            }`}
          />
          {errors.description && <p className="text-red-300 text-sm mt-1">{errors.description}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50"
            >
              <option value="active">🟢 Aktiv</option>
              <option value="paused">🟡 Pausiert</option>
              <option value="archived">⚪ Archiviert</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Tags (komma-getrennt)
            </label>
            <input
              type="text"
              name="tags"
              value={formData.tags.join(', ')}
              onChange={handleChange}
              placeholder="z.B. automation, cloud"
              className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
            />
          </div>
        </div>
      </div>

      {/* Scoring Panel - Real-time Updates */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-6">Scoring & Bewertung</h3>
        <ScoringPanel 
          metrics={formData.metrics} 
          onChange={handleMetricsChange}
          readOnly={false}
        />
        
        {/* Score summary */}
        <div className="mt-6 pt-6 border-t border-slate-700/30">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-900/40 rounded-lg p-4">
              <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Score</p>
              <p className="text-3xl font-bold text-blue-300">{calculatedScore}</p>
            </div>
            <div className="bg-slate-900/40 rounded-lg p-4">
              <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Tier</p>
              <p className="text-lg font-bold text-yellow-300">{calculatedTier}</p>
            </div>
            <div className="bg-slate-900/40 rounded-lg p-4">
              <p className="text-xs text-slate-400 uppercase font-semibold mb-1">Status</p>
              <p className="text-lg font-bold text-green-300">{formData.status}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Notes Section */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Notizen
        </label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Interne Notizen, Beobachtungen, nächste Schritte..."
          rows={4}
          className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 resize-none"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-6 border-t border-slate-700/30">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 bg-slate-800/50 border border-slate-700/50 text-slate-300 rounded-lg hover:bg-slate-700/50 transition-colors font-medium"
        >
          Abbrechen
        </button>
        <button
          type="submit"
          disabled={submitting || isLoading}
          className="flex-1 px-4 py-3 bg-blue-600/50 border border-blue-500/50 text-blue-300 rounded-lg hover:bg-blue-600/70 disabled:opacity-50 transition-colors font-medium"
        >
          {submitting || isLoading ? '⏳ Speichern...' : '✓ Speichern & Schließen'}
        </button>
      </div>
    </form>
  );
};

function getDefaultMetrics(): ProjectMetrics {
  return {
    automatisierung: 0,
    aufwand: 0,
    umsatz: 0,
    skalierbarkeit: 5,
    konkurrenz: 5,
    entwicklungspotential: 5,
    zukunftsfaehigkeit: 5,
    roi: 0,
  };
}

export default ProjectForm;

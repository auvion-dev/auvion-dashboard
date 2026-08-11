/**
 * Project creation/edit form component
 * Handles title, description, investment, and hourly rate inputs
 */

import React, { useState, useEffect } from 'react';
import { Project, ProjectMetrics } from '../../shared/types';

export interface ProjectFormData {
  name: string;
  description: string;
  investment?: {
    upfrontCost: number;
    monthlyMaintenance: number;
  };
  hourlyRate?: number;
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
    investment: {
      upfrontCost: 0,
      monthlyMaintenance: 0,
    },
    hourlyRate: 50,
    metrics: initialProject?.metrics || getDefaultMetrics(),
    status: initialProject?.status || 'active',
    tags: initialProject?.tags || [],
    notes: initialProject?.notes || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name.startsWith('investment.')) {
      const key = name.split('.')[1] as keyof typeof formData.investment;
      setFormData(prev => ({
        ...prev,
        investment: {
          ...prev.investment!,
          [key]: parseFloat(value) || 0,
        },
      }));
    } else if (name.startsWith('metrics.')) {
      const key = name.split('.')[1] as keyof ProjectMetrics;
      setFormData(prev => ({
        ...prev,
        metrics: {
          ...prev.metrics,
          [key]: parseFloat(value) || 0,
        },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: name === 'tags' ? value.split(',').map(t => t.trim()).filter(Boolean) : value,
      }));
    }

    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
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
    <form onSubmit={handleSubmit} className="space-y-6">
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
            placeholder="z.B. automation, cloud, scaling"
            className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
          />
        </div>
      </div>

      {/* Investment & Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Investment Section */}
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6 space-y-4">
          <h3 className="text-lg font-semibold text-white">Investitionen</h3>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Einmalige Kosten (€)
            </label>
            <input
              type="number"
              name="investment.upfrontCost"
              value={formData.investment?.upfrontCost || 0}
              onChange={handleChange}
              placeholder="0"
              min="0"
              step="100"
              className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Monatliche Kosten (€)
            </label>
            <input
              type="number"
              name="investment.monthlyMaintenance"
              value={formData.investment?.monthlyMaintenance || 0}
              onChange={handleChange}
              placeholder="0"
              min="0"
              step="10"
              className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Stundensatz (€/h)
            </label>
            <input
              type="number"
              name="hourlyRate"
              value={formData.hourlyRate || 50}
              onChange={handleChange}
              placeholder="50"
              min="0"
              step="5"
              className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
            />
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6 space-y-4">
          <h3 className="text-lg font-semibold text-white">Kennzahlen</h3>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Monatlicher Umsatz (€)
            </label>
            <input
              type="number"
              name="metrics.umsatz"
              value={formData.metrics.umsatz}
              onChange={handleChange}
              placeholder="0"
              min="0"
              step="100"
              className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Aufwand (Stunden/Monat)
            </label>
            <input
              type="number"
              name="metrics.aufwand"
              value={formData.metrics.aufwand}
              onChange={handleChange}
              placeholder="0"
              min="0"
              step="1"
              className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Automatisierung (%)
            </label>
            <input
              type="number"
              name="metrics.automatisierung"
              value={formData.metrics.automatisierung}
              onChange={handleChange}
              placeholder="0"
              min="0"
              max="100"
              step="5"
              className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
            />
          </div>
        </div>
      </div>

      {/* Rating Dimensions */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6 space-y-4">
        <h3 className="text-lg font-semibold text-white">Bewertungen (1-10)</h3>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { key: 'skalierbarkeit', label: 'Skalierbarkeit', icon: '📈' },
            { key: 'konkurrenz', label: 'Konkurrenz', icon: '🏆' },
            { key: 'entwicklungspotential', label: 'Potential', icon: '🚀' },
            { key: 'zukunftsfaehigkeit', label: 'Zukunft', icon: '🔮' },
          ].map(({ key, label, icon }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {icon} {label}
              </label>
              <input
                type="number"
                name={`metrics.${key}`}
                value={formData.metrics[key as keyof ProjectMetrics]}
                onChange={handleChange}
                min="1"
                max="10"
                step="1"
                className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 text-center"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Notizen
        </label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Interne Notizen, Beobachtungen, nächste Schritte..."
          rows={3}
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
          className="flex-1 px-4 py-2 bg-blue-600/50 border border-blue-500/50 text-blue-300 rounded-lg hover:bg-blue-600/70 disabled:opacity-50 transition-colors font-medium"
        >
          {submitting || isLoading ? '⏳ Speichern...' : '✓ Speichern'}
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

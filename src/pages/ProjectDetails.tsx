/**
 * Project details page
 * Full edit view for a single project with scoring
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Project, ProjectMetrics } from '../../shared/types';
import { ProjectDetailsProps } from '../types';
import ScoringPanel, { calculateOverallScore } from '../components/ScoringPanel';
import { useDashboard } from '../App';

const ProjectDetails: React.FC<ProjectDetailsProps> = ({
  project: initialProject,
  onSave,
  onDelete,
  onClose,
}) => {
  const { updateProject, deleteProject } = useDashboard();
  const [project, setProject] = useState<Project>(initialProject);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Update overall score when metrics change
  const updateMetrics = useCallback((metrics: ProjectMetrics) => {
    setProject(prev => ({
      ...prev,
      metrics,
      overallScore: calculateOverallScore(metrics),
    }));
  }, []);

  // Determine tier based on overall score
  const suggestedTier = useMemo(() => {
    const score = project.overallScore;
    if (score >= 75) return 'Skalieren';
    if (score >= 60) return 'Ausbauen';
    if (score >= 40) return 'Beobachten';
    return 'Einstellen';
  }, [project.overallScore]);

  // Handle save
  const handleSave = async () => {
    try {
      setError(null);
      setIsSaving(true);
      
      // Validate required fields
      if (!project.name.trim()) {
        throw new Error('Projektname ist erforderlich');
      }
      if (!project.description.trim()) {
        throw new Error('Projektbeschreibung ist erforderlich');
      }

      await updateProject(project.id, {
        name: project.name,
        description: project.description,
        metrics: project.metrics,
        overallScore: project.overallScore,
        tier: project.tier,
        status: project.status,
        tags: project.tags,
        notes: project.notes,
        updatedAt: new Date().toISOString(),
      });

      setSuccess('Projekt erfolgreich gespeichert');
      setIsEditing(false);

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fehler beim Speichern';
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    try {
      setError(null);
      setIsSaving(true);
      await deleteProject(project.id);
      setSuccess('Projekt gelöscht');
      setTimeout(() => onClose(), 1000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fehler beim Löschen';
      setError(message);
    } finally {
      setIsSaving(false);
      setDeleteConfirm(false);
    }
  };

  // Tier display configuration
  const tierConfig = {
    'Skalieren': { bg: 'green-900/30', border: 'green-500/50', text: 'green-300', icon: '🚀' },
    'Ausbauen': { bg: 'yellow-900/30', border: 'yellow-500/50', text: 'yellow-300', icon: '📈' },
    'Beobachten': { bg: 'gray-900/30', border: 'gray-500/50', text: 'gray-300', icon: '👁️' },
    'Einstellen': { bg: 'red-900/30', border: 'red-500/50', text: 'red-300', icon: '🛑' },
  };

  const currentTierConfig = tierConfig[project.tier];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <button
          onClick={onClose}
          className="px-4 py-2 text-slate-400 hover:text-slate-300 hover:bg-slate-800/50 rounded-lg transition-colors"
        >
          ← Zurück
        </button>

        <div className="flex gap-3">
          {isEditing && (
            <button
              onClick={() => {
                setProject(initialProject);
                setIsEditing(false);
              }}
              className="px-4 py-2 bg-slate-800/50 border border-slate-700/50 text-slate-300 rounded-lg hover:bg-slate-700/50 transition-colors"
            >
              Abbrechen
            </button>
          )}
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`px-4 py-2 rounded-lg transition-colors font-medium ${
              isEditing
                ? 'bg-slate-800/50 border border-slate-700/50 text-slate-300 hover:bg-slate-700/50'
                : 'bg-blue-600/50 border border-blue-500/50 text-blue-300 hover:bg-blue-600/70'
            }`}
          >
            {isEditing ? '✕ Beenden' : '✎ Bearbeiten'}
          </button>
          {isEditing && (
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-2 bg-green-600/50 border border-green-500/50 text-green-300 rounded-lg hover:bg-green-600/70 disabled:opacity-50 transition-colors font-medium"
            >
              {isSaving ? '⏳ Speichern...' : '✓ Speichern'}
            </button>
          )}
        </div>
      </div>

      {/* Status messages */}
      {error && (
        <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 text-red-300 text-sm">
          ⚠️ {error}
        </div>
      )}
      {success && (
        <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4 text-green-300 text-sm">
          ✓ {success}
        </div>
      )}

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column - Project info */}
        <div className="lg:col-span-1 space-y-6">
          {/* Basic info card */}
          <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6 backdrop-blur-sm space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                Projektname
              </label>
              <input
                type="text"
                value={project.name}
                onChange={(e) => setProject({ ...project, name: e.target.value })}
                disabled={!isEditing}
                className="w-full bg-slate-700/50 border border-slate-600/50 rounded px-3 py-2 text-white placeholder-slate-500 disabled:opacity-50 focus:outline-none focus:border-blue-500/50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                Beschreibung
              </label>
              <textarea
                value={project.description}
                onChange={(e) => setProject({ ...project, description: e.target.value })}
                disabled={!isEditing}
                rows={3}
                className="w-full bg-slate-700/50 border border-slate-600/50 rounded px-3 py-2 text-white placeholder-slate-500 disabled:opacity-50 focus:outline-none focus:border-blue-500/50 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                Status
              </label>
              <select
                value={project.status}
                onChange={(e) => setProject({ ...project, status: e.target.value as any })}
                disabled={!isEditing}
                className="w-full bg-slate-700/50 border border-slate-600/50 rounded px-3 py-2 text-white disabled:opacity-50 focus:outline-none focus:border-blue-500/50"
              >
                <option value="active">🟢 Aktiv</option>
                <option value="paused">🟡 Pausiert</option>
                <option value="archived">⚪ Archiviert</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                Tags
              </label>
              <input
                type="text"
                value={project.tags.join(', ')}
                onChange={(e) => setProject({ ...project, tags: e.target.value.split(',').map(t => t.trim()) })}
                disabled={!isEditing}
                placeholder="Komma-getrennt"
                className="w-full bg-slate-700/50 border border-slate-600/50 rounded px-3 py-2 text-white placeholder-slate-500 disabled:opacity-50 focus:outline-none focus:border-blue-500/50 text-sm"
              />
            </div>
          </div>

          {/* Tier card */}
          <div className={`bg-${currentTierConfig.bg} border border-${currentTierConfig.border} rounded-lg p-6 backdrop-blur-sm`}>
            <p className="text-xs font-semibold text-slate-400 uppercase mb-3">Kategorie</p>
            <div className="space-y-2">
              {isEditing && (
                <div className="space-y-2 mb-3">
                  {(['Skalieren', 'Ausbauen', 'Beobachten', 'Einstellen'] as const).map(tier => (
                    <label key={tier} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={project.tier === tier}
                        onChange={() => setProject({ ...project, tier })}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">{tierConfig[tier].icon} {tier}</span>
                    </label>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{currentTierConfig.icon}</span>
                <p className={`text-lg font-bold text-${currentTierConfig.text}`}>
                  {project.tier}
                </p>
              </div>
              <p className="text-xs text-slate-400">
                Vorschlag: <span className="font-semibold">{suggestedTier}</span>
                {suggestedTier !== project.tier && (
                  <button
                    onClick={() => setProject({ ...project, tier: suggestedTier })}
                    disabled={!isEditing}
                    className="ml-2 text-blue-300 hover:underline disabled:opacity-50"
                  >
                    Anwenden
                  </button>
                )}
              </p>
            </div>
          </div>

          {/* Created/Updated dates */}
          <div className="bg-slate-800/40 border border-slate-700/40 rounded-lg p-4 text-xs text-slate-500">
            <p className="mb-2">Erstellt: {new Date(project.createdAt).toLocaleDateString('de-DE')}</p>
            <p>Aktualisiert: {new Date(project.updatedAt).toLocaleDateString('de-DE')}</p>
          </div>

          {/* Delete button */}
          {isEditing && (
            <button
              onClick={() => setDeleteConfirm(true)}
              className="w-full px-4 py-2 bg-red-900/30 border border-red-500/50 text-red-300 rounded-lg hover:bg-red-900/50 transition-colors font-medium"
            >
              🗑️ Projekt löschen
            </button>
          )}
        </div>

        {/* Right column - Scoring */}
        <div className="lg:col-span-2">
          <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6 backdrop-blur-sm">
            <ScoringPanel
              metrics={project.metrics}
              onChange={updateMetrics}
              readOnly={!isEditing}
            />
          </div>

          {/* Notes */}
          <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6 backdrop-blur-sm mt-6">
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-3">
              Notizen
            </label>
            <textarea
              value={project.notes}
              onChange={(e) => setProject({ ...project, notes: e.target.value })}
              disabled={!isEditing}
              rows={4}
              placeholder="Interne Notizen, Beobachtungen, nächste Schritte..."
              className="w-full bg-slate-700/50 border border-slate-600/50 rounded px-3 py-2 text-white placeholder-slate-500 disabled:opacity-50 focus:outline-none focus:border-blue-500/50 resize-none"
            />
          </div>
        </div>
      </div>

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">Projekt löschen?</h2>
            <p className="text-slate-300 mb-6">
              Sind Sie sicher, dass Sie das Projekt "{project.name}" löschen möchten?
              Diese Aktion kann nicht rückgängig gemacht werden.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(false)}
                className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                Abbrechen
              </button>
              <button
                onClick={handleDelete}
                disabled={isSaving}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg transition-colors font-medium"
              >
                {isSaving ? '⏳' : '🗑️'} Löschen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetails;

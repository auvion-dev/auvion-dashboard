/**
 * Project details page
 * Full edit view for a single project with auto-save and real-time scoring
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Project, ProjectMetrics } from '../../shared/types';
import ScoringPanel from '../components/ScoringPanel';
import { calculateScore, getTierFromScore, getTierConfig, getScoreInterpretation } from '../services/scoring-engine';
import { db } from '../services/db';

const ProjectDetails: React.FC<{
  project: Project;
  onSave: (project: Project) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onClose: () => void;
}> = ({
  project: initialProject,
  onClose,
}) => {
  const [project, setProject] = useState<Project>(initialProject);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [autoSaveTimer, setAutoSaveTimer] = useState<NodeJS.Timeout | null>(null);

  // Update overall score when metrics change
  const updateMetrics = useCallback((metrics: ProjectMetrics) => {
    const newScore = calculateScore(metrics);
    const newTier = getTierFromScore(newScore);
    setProject(prev => ({
      ...prev,
      metrics,
      overallScore: newScore,
      tier: newTier,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  // Auto-save when changes are made (debounced)
  useEffect(() => {
    if (!isEditing || project.id === initialProject.id && JSON.stringify(project) === JSON.stringify(initialProject)) {
      return;
    }

    // Clear existing timer
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
    }

    // Set new auto-save timer (3 seconds after last change)
    const timer = setTimeout(() => {
      handleAutoSave();
    }, 3000);

    setAutoSaveTimer(timer);

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [project, isEditing]);

  // Auto-save handler
  const handleAutoSave = async () => {
    if (!isEditing) return;

    try {
      setError(null);
      setIsSaving(true);

      // Update via database
      await db.updateProject(project.id, {
        name: project.name,
        description: project.description,
        metrics: project.metrics,
        overallScore: project.overallScore,
        tier: project.tier,
        status: project.status,
        tags: project.tags,
        notes: project.notes,
      });

      setLastSaved(new Date());
      setSuccess('✓ Automatisch gespeichert');
      setTimeout(() => setSuccess(null), 2000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fehler beim Speichern';
      setError(message);
      console.error('Auto-save failed:', err);
    } finally {
      setIsSaving(false);
    }
  };

  // Manual save handler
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

      await db.updateProject(project.id, {
        name: project.name,
        description: project.description,
        metrics: project.metrics,
        overallScore: project.overallScore,
        tier: project.tier,
        status: project.status,
        tags: project.tags,
        notes: project.notes,
      });

      setLastSaved(new Date());
      setSuccess('✓ Projekt erfolgreich gespeichert');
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

  // Delete handler
  const handleDelete = async () => {
    try {
      setError(null);
      setIsSaving(true);
      await db.deleteProject(project.id);
      setSuccess('✓ Projekt gelöscht');
      setTimeout(() => onClose(), 1000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fehler beim Löschen';
      setError(message);
    } finally {
      setIsSaving(false);
      setDeleteConfirm(false);
    }
  };

  const tierConfig = getTierConfig(project.tier);
  const scoreInterpretation = useMemo(() => getScoreInterpretation(project.overallScore), [project.overallScore]);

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
                setError(null);
                setSuccess(null);
              }}
              className="px-4 py-2 bg-slate-800/50 border border-slate-700/50 text-slate-300 rounded-lg hover:bg-slate-700/50 transition-colors"
            >
              ✕ Verwerfen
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
          {success}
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
                onChange={(e) => setProject({ ...project, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                disabled={!isEditing}
                placeholder="z.B. automation, cloud"
                className="w-full bg-slate-700/50 border border-slate-600/50 rounded px-3 py-2 text-white placeholder-slate-500 disabled:opacity-50 focus:outline-none focus:border-blue-500/50"
              />
            </div>
          </div>

          {/* Score summary card */}
          <div className={`bg-gradient-to-br ${tierConfig.bg} border ${tierConfig.border} rounded-lg p-6 backdrop-blur-sm`}>
            <div className="text-center">
              <p className={`text-sm font-semibold ${tierConfig.text} uppercase tracking-wider mb-2`}>
                {tierConfig.label}
              </p>
              <p className="text-4xl font-bold text-white mb-2">{Math.round(project.overallScore)}</p>
              <p className="text-xs text-slate-400">/100</p>
              <p className="text-xs text-slate-500 mt-3 italic">{scoreInterpretation}</p>
            </div>
          </div>

          {/* Metadata card */}
          <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-4 space-y-3 text-sm">
            <div>
              <p className="text-xs text-slate-400 uppercase font-semibold">Erstellt</p>
              <p className="text-slate-300">{new Date(project.createdAt).toLocaleDateString('de-DE')}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase font-semibold">Aktualisiert</p>
              <p className="text-slate-300">{new Date(project.updatedAt).toLocaleDateString('de-DE')}</p>
            </div>
            {lastSaved && (
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Zuletzt gespeichert</p>
                <p className="text-green-300">{lastSaved.toLocaleTimeString('de-DE')}</p>
              </div>
            )}
            {isEditing && isSaving && (
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Status</p>
                <p className="text-yellow-300">⏳ Wird gespeichert...</p>
              </div>
            )}
          </div>

          {/* Delete button */}
          {!isEditing && (
            <button
              onClick={() => setDeleteConfirm(true)}
              className="w-full px-4 py-2 bg-red-600/30 border border-red-500/50 text-red-300 rounded-lg hover:bg-red-600/50 transition-colors font-medium"
            >
              🗑️ Projekt löschen
            </button>
          )}
        </div>

        {/* Right column - Scoring panel */}
        <div className="lg:col-span-2 bg-slate-800/60 border border-slate-700/50 rounded-lg p-6 backdrop-blur-sm">
          <h3 className="text-lg font-semibold text-white mb-6">Scoring & Bewertung</h3>
          <ScoringPanel
            metrics={project.metrics}
            onChange={updateMetrics}
            readOnly={!isEditing}
          />
        </div>
      </div>

      {/* Notes section */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Notizen</h3>
        <textarea
          value={project.notes}
          onChange={(e) => setProject({ ...project, notes: e.target.value })}
          disabled={!isEditing}
          placeholder="Interne Notizen, Beobachtungen, nächste Schritte..."
          rows={5}
          className="w-full bg-slate-700/50 border border-slate-600/50 rounded px-4 py-3 text-white placeholder-slate-500 disabled:opacity-50 focus:outline-none focus:border-blue-500/50 resize-none"
        />
      </div>

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 max-w-sm mx-4">
            <h3 className="text-lg font-bold text-white mb-3">Projekt löschen?</h3>
            <p className="text-slate-300 text-sm mb-6">
              Sind Sie sicher, dass Sie <span className="font-semibold">"{project.name}"</span> permanent löschen möchten? 
              Diese Aktion kann nicht rückgängig gemacht werden.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(false)}
                disabled={isSaving}
                className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors disabled:opacity-50 font-medium"
              >
                Abbrechen
              </button>
              <button
                onClick={handleDelete}
                disabled={isSaving}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 font-medium"
              >
                {isSaving ? '⏳ Löschen...' : '🗑️ Löschen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetails;

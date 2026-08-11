/**
 * Project card component
 * Displays project summary with mini score visualization
 */

import React, { useMemo, useState } from 'react';
import { Project } from '../../shared/types';
import { ProjectCardProps } from '../types';

interface ProjectCardWithDeleteProps extends ProjectCardProps {
  onDelete?: (projectId: string) => Promise<void>;
  onEdit?: (project: Project) => void;
}

const ProjectCard: React.FC<ProjectCardWithDeleteProps> = ({ project, onClick, isSelected, onDelete, onEdit }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  // Determine tier color
  const tierColors: Record<Project['tier'], { bg: string; border: string; text: string; icon: string }> = {
    'Skalieren': { bg: 'green-900/20', border: 'green-500/40', text: 'green-300', icon: '🚀' },
    'Ausbauen': { bg: 'yellow-900/20', border: 'yellow-500/40', text: 'yellow-300', icon: '📈' },
    'Beobachten': { bg: 'gray-900/20', border: 'gray-500/40', text: 'gray-300', icon: '👁️' },
    'Einstellen': { bg: 'red-900/20', border: 'red-500/40', text: 'red-300', icon: '🛑' },
  };

  const colors = tierColors[project.tier];

  // Score visualization
  const scorePercentage = (project.overallScore / 100) * 100;
  const scoreColor = project.overallScore >= 70 ? 'green' : project.overallScore >= 50 ? 'yellow' : 'red';

  // Format metrics for display
  const metricsDisplay = useMemo(() => {
    const m = project.metrics;
    return [
      { label: 'Automatisierung', value: `${m.automatisierung}%` },
      { label: 'Aufwand', value: `${m.aufwand}h` },
      { label: 'Umsatz', value: `€${Math.round(m.umsatz)}` },
      { label: 'Skalierbarkeit', value: `${m.skalierbarkeit}/10` },
    ];
  }, [project.metrics]);

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onDelete) return;

    try {
      setIsDeleting(true);
      await onDelete(project.id);
    } catch (error) {
      console.error('Failed to delete project:', error);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onEdit) {
      onEdit(project);
    } else {
      onClick(project);
    }
  };

  return (
    <div
      onClick={() => onClick(project)}
      className={`
        group relative bg-slate-800/60 border backdrop-blur-sm rounded-lg p-6
        cursor-pointer transition-all duration-300
        hover:bg-slate-800/80 hover:shadow-lg hover:shadow-blue-500/10
        ${isSelected 
          ? 'border-blue-500/60 bg-slate-800/80 shadow-lg shadow-blue-500/20' 
          : 'border-slate-700/50 hover:border-slate-600/50'
        }
      `}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-white group-hover:text-blue-300 transition-colors">
            {project.name}
          </h3>
          <p className="text-sm text-slate-400 mt-1 line-clamp-2">
            {project.description}
          </p>
        </div>
        <span className={`text-2xl ml-2 flex-shrink-0`}>{colors.icon}</span>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 mb-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleEdit}
          className="flex-1 px-2 py-1 text-xs bg-blue-500/30 hover:bg-blue-500/50 border border-blue-500/30 text-blue-300 rounded transition-colors"
        >
          ✎ Bearbeiten
        </button>
        {onDelete && (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="flex-1 px-2 py-1 text-xs bg-red-500/30 hover:bg-red-500/50 border border-red-500/30 text-red-300 rounded transition-colors"
          >
            🗑️ Löschen
          </button>
        )}
      </div>

      {/* Overall score */}
      <div className="mb-4">
        <div className="flex justify-between items-end mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Gesamt-Score
          </span>
          <span className="text-2xl font-bold text-white">
            {project.overallScore.toFixed(0)}
          </span>
        </div>
        <div className="w-full bg-slate-900/50 rounded-full h-2 overflow-hidden">
          <div
            className={`
              h-full rounded-full transition-all duration-300
              ${scoreColor === 'green' ? 'bg-green-500' : scoreColor === 'yellow' ? 'bg-yellow-500' : 'bg-red-500'}
            `}
            style={{ width: `${scorePercentage}%` }}
          />
        </div>
      </div>

      {/* Tier badge */}
      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full mb-4 bg-${colors.bg} border border-${colors.border}`}>
        <span className="text-xs font-semibold text-${colors.text}">
          {project.tier}
        </span>
      </div>

      {/* Quick metrics */}
      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-700/30">
        {metricsDisplay.map((metric, idx) => (
          <div key={idx} className="text-xs">
            <span className="text-slate-500">{metric.label}</span>
            <p className="font-semibold text-slate-300 mt-0.5">{metric.value}</p>
          </div>
        ))}
      </div>

      {/* Status indicator */}
      <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Hover overlay hint */}
      <div className="absolute inset-0 rounded-lg bg-gradient-to-t from-slate-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 max-w-sm mx-4">
            <h3 className="text-lg font-bold text-white mb-3">Projekt löschen?</h3>
            <p className="text-slate-300 text-sm mb-6">
              Sind Sie sicher, dass Sie "{project.name}" löschen möchten? Diese Aktion kann nicht rückgängig gemacht werden.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                Abbrechen
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 font-medium"
              >
                {isDeleting ? '⏳' : '🗑️'} Löschen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectCard;

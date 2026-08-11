/**
 * Project list component
 * Grid view of all projects with responsive layout
 */

import React, { useMemo } from 'react';
import { Project } from '../../shared/types';
import { ProjectListProps } from '../types';
import ProjectCard from './ProjectCard';

interface ProjectListExtendedProps extends ProjectListProps {
  onDeleteProject?: (projectId: string) => Promise<void>;
}

const ProjectList: React.FC<ProjectListExtendedProps> = ({
  projects,
  onSelectProject,
  selectedProjectId,
  filterTier,
  onDeleteProject,
}) => {
  // Filter by tier if specified
  const displayProjects = useMemo(() => {
    if (!filterTier) return projects;
    return projects.filter(p => p.tier === filterTier);
  }, [projects, filterTier]);

  // Sort projects by score (descending)
  const sortedProjects = useMemo(() => {
    return [...displayProjects].sort((a, b) => b.overallScore - a.overallScore);
  }, [displayProjects]);

  if (sortedProjects.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-4">📭</div>
        <h3 className="text-lg font-medium text-slate-300">Keine Projekte</h3>
        <p className="text-slate-500 text-sm mt-2">
          Entspricht nicht den aktuellen Filterkriterien
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-white">
          {displayProjects.length} {displayProjects.length === 1 ? 'Projekt' : 'Projekte'}
        </h2>
        <div className="text-sm text-slate-500">
          Sortiert nach Bewertung
        </div>
      </div>

      {/* Grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedProjects.map(project => (
          <ProjectCard
            key={project.id}
            project={project}
            onClick={onSelectProject}
            isSelected={project.id === selectedProjectId}
            onDelete={onDeleteProject}
            onEdit={onSelectProject}
          />
        ))}
      </div>

      {/* Summary statistics */}
      {displayProjects.length > 0 && (
        <div className="mt-8 pt-6 border-t border-slate-700/30">
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-slate-800/40 border border-slate-700/40 rounded-lg p-4">
              <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Ø Bewertung</p>
              <p className="text-2xl font-bold text-blue-300">
                {(displayProjects.reduce((sum, p) => sum + p.overallScore, 0) / displayProjects.length).toFixed(1)}
              </p>
            </div>
            <div className="bg-slate-800/40 border border-slate-700/40 rounded-lg p-4">
              <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Ø Aufwand</p>
              <p className="text-2xl font-bold text-yellow-300">
                {(displayProjects.reduce((sum, p) => sum + p.metrics.aufwand, 0) / displayProjects.length).toFixed(0)}h
              </p>
            </div>
            <div className="bg-slate-800/40 border border-slate-700/40 rounded-lg p-4">
              <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Ø Umsatz</p>
              <p className="text-2xl font-bold text-green-300">
                €{(displayProjects.reduce((sum, p) => sum + p.metrics.umsatz, 0) / displayProjects.length).toFixed(0)}
              </p>
            </div>
            <div className="bg-slate-800/40 border border-slate-700/40 rounded-lg p-4">
              <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Ø ROI</p>
              <p className="text-2xl font-bold text-purple-300">
                {(displayProjects.reduce((sum, p) => sum + p.metrics.roi, 0) / displayProjects.length).toFixed(0)}%
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectList;

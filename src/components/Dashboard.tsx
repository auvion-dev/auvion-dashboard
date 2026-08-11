/**
 * Dashboard home page
 * Displays overview of all projects with filtering and quick actions
 */

import React, { useState, useMemo } from 'react';
import { Project } from '../../shared/types';
import { DashboardProps } from '../types';
import ProjectList from './ProjectList';
import { useDashboard } from '../App';

type TierType = Project['tier'] | 'Alle';

interface DashboardExtendedProps extends DashboardProps {
  onDeleteProject?: (projectId: string) => Promise<void>;
}

const Dashboard: React.FC<DashboardExtendedProps> = ({ onSelectProject, loading, error, onDeleteProject }) => {
  const { projects, refreshProjects } = useDashboard();
  const [selectedTier, setSelectedTier] = useState<TierType>('Alle');
  const [searchTerm, setSearchTerm] = useState('');

  // Filter projects
  const filteredProjects = useMemo(() => {
    return projects.filter(project => {
      const matchesTier = selectedTier === 'Alle' || project.tier === selectedTier;
      const matchesSearch = 
        project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesTier && matchesSearch;
    });
  }, [projects, selectedTier, searchTerm]);

  // Calculate statistics
  const stats = useMemo(() => {
    return {
      total: projects.length,
      skalieren: projects.filter(p => p.tier === 'Skalieren').length,
      ausbauen: projects.filter(p => p.tier === 'Ausbauen').length,
      beobachten: projects.filter(p => p.tier === 'Beobachten').length,
      einstellen: projects.filter(p => p.tier === 'Einstellen').length,
      avgScore: projects.length > 0 
        ? (projects.reduce((sum, p) => sum + p.overallScore, 0) / projects.length).toFixed(1)
        : '0',
    };
  }, [projects]);

  const tiers: { label: TierType; color: string; icon: string }[] = [
    { label: 'Alle', color: 'slate', icon: '📊' },
    { label: 'Skalieren', color: 'green', icon: '🚀' },
    { label: 'Ausbauen', color: 'yellow', icon: '📈' },
    { label: 'Beobachten', color: 'gray', icon: '👁️' },
    { label: 'Einstellen', color: 'red', icon: '🛑' },
  ];

  return (
    <div className="space-y-8">
      {/* Statistics cards */}
      <div className="grid grid-cols-5 gap-4">
        <StatCard
          label="Gesamt"
          value={stats.total}
          icon="📊"
          color="slate"
        />
        <StatCard
          label="Skalieren"
          value={stats.skalieren}
          icon="🚀"
          color="green"
        />
        <StatCard
          label="Ausbauen"
          value={stats.ausbauen}
          icon="📈"
          color="yellow"
        />
        <StatCard
          label="Beobachten"
          value={stats.beobachten}
          icon="👁️"
          color="gray"
        />
        <StatCard
          label="Einstellen"
          value={stats.einstellen}
          icon="🛑"
          color="red"
        />
      </div>

      {/* Average score card */}
      <div className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 border border-blue-500/20 rounded-lg p-6 backdrop-blur-sm">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-slate-400 text-sm font-medium mb-2">Durchschnittliche Bewertung</h3>
            <p className="text-3xl font-bold text-blue-300">{stats.avgScore}</p>
          </div>
          <div className="text-5xl opacity-20">⭐</div>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          {tiers.map(tier => (
            <button
              key={tier.label}
              onClick={() => setSelectedTier(tier.label)}
              className={`px-4 py-2 rounded-lg transition-all font-medium text-sm flex items-center gap-2 ${
                selectedTier === tier.label
                  ? `bg-${tier.color}-600/40 border border-${tier.color}-500/60 text-${tier.color}-300`
                  : `bg-slate-800/40 border border-slate-700/40 text-slate-400 hover:bg-slate-700/50`
              }`}
            >
              <span>{tier.icon}</span>
              {tier.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Projekte durchsuchen..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500/50 focus:bg-slate-800/80 transition-colors"
          />
          <span className="absolute right-3 top-2.5 text-slate-600">🔍</span>
        </div>
      </div>

      {/* Error handling */}
      {error && (
        <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 text-red-300">
          <p className="font-medium">Fehler: {error}</p>
          <button
            onClick={refreshProjects}
            className="mt-2 text-sm underline hover:no-underline"
          >
            Erneut versuchen
          </button>
        </div>
      )}

      {/* Loading state */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="text-slate-400">
            <div className="animate-spin text-3xl mb-2">⏳</div>
            <p>Lädt...</p>
          </div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-5xl mb-4">📭</div>
          <h3 className="text-lg font-medium text-slate-300 mb-2">
            {projects.length === 0 ? 'Keine Projekte vorhanden' : 'Keine Projekte gefunden'}
          </h3>
          <p className="text-slate-400 text-sm">
            {projects.length === 0
              ? 'Erstellen Sie ein neues Projekt, um zu beginnen'
              : 'Versuchen Sie, Ihre Suchkriterien zu ändern'}
          </p>
        </div>
      ) : (
        <ProjectList
          projects={filteredProjects}
          onSelectProject={onSelectProject}
          onDeleteProject={onDeleteProject}
        />
      )}
    </div>
  );
};

// Statistics card component
interface StatCardProps {
  label: string;
  value: number | string;
  icon: string;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, color }) => {
  const colorMap: Record<string, { bg: string; border: string; text: string }> = {
    slate: { bg: 'slate-800/40', border: 'slate-700/40', text: 'slate-300' },
    green: { bg: 'green-900/20', border: 'green-500/30', text: 'green-300' },
    yellow: { bg: 'yellow-900/20', border: 'yellow-500/30', text: 'yellow-300' },
    gray: { bg: 'gray-900/20', border: 'gray-500/30', text: 'gray-300' },
    red: { bg: 'red-900/20', border: 'red-500/30', text: 'red-300' },
  };

  const colors = colorMap[color];

  return (
    <div className={`bg-${colors.bg} border border-${colors.border} rounded-lg p-4 backdrop-blur-sm`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">{label}</p>
          <p className={`text-2xl font-bold text-${colors.text} mt-1`}>{value}</p>
        </div>
        <div className="text-3xl opacity-50">{icon}</div>
      </div>
    </div>
  );
};

export default Dashboard;

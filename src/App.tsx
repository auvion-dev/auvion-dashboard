/**
 * Main application layout and context provider
 * Manages global state for projects and UI
 */

import React, { useState, useEffect, ReactNode } from 'react';
import { Project, ProjectMetrics } from '../shared/types';
import { DashboardContextType } from './types';
import Dashboard from './components/Dashboard';
import ProjectDetails from './pages/ProjectDetails';
import BenchmarkPage from './pages/BenchmarkPage';
import SettingsPage from './pages/SettingsPage';
import ProjectForm, { ProjectFormData } from './components/ProjectForm';
import { db } from './services/db';

// Create global context
export const DashboardContext = React.createContext<DashboardContextType | null>(null);

// Custom hook for using context
export const useDashboard = (): DashboardContextType => {
  const context = React.useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within DashboardProvider');
  }
  return context;
};

// Provider component
export const DashboardProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Load projects on mount
  useEffect(() => {
    refreshProjects();
  }, []);

  const refreshProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await db.getProjects();
      setProjects(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fehler beim Laden der Projekte';
      setError(message);
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateScore = (metrics: ProjectMetrics): number => {
    // Scoring weights
    const weights = {
      automatisierung: 0.10,
      aufwand: 0.10,
      umsatz: 0.20,
      skalierbarkeit: 0.15,
      konkurrenz: 0.10,
      entwicklungspotential: 0.10,
      zukunftsfaehigkeit: 0.10,
      roi: 0.15,
    };

    // Normalize metrics to 0-100 scale
    const normalized = {
      automatisierung: metrics.automatisierung, // already %
      aufwand: Math.min((metrics.aufwand / 40) * 100, 100), // 40h = 100%
      umsatz: Math.min((metrics.umsatz / 100000) * 100, 100), // €100k = 100%
      skalierbarkeit: (metrics.skalierbarkeit / 10) * 100,
      konkurrenz: (metrics.konkurrenz / 10) * 100,
      entwicklungspotential: (metrics.entwicklungspotential / 10) * 100,
      zukunftsfaehigkeit: (metrics.zukunftsfaehigkeit / 10) * 100,
      roi: metrics.roi,
    };

    // Apply weights and calculate score
    const score =
      (normalized.automatisierung * weights.automatisierung) +
      (normalized.aufwand * weights.aufwand) +
      (normalized.umsatz * weights.umsatz) +
      (normalized.skalierbarkeit * weights.skalierbarkeit) +
      (normalized.konkurrenz * weights.konkurrenz) +
      (normalized.entwicklungspotential * weights.entwicklungspotential) +
      (normalized.zukunftsfaehigkeit * weights.zukunftsfaehigkeit) +
      (normalized.roi * weights.roi);

    return Math.round(score);
  };

  const getTierFromScore = (score: number): Project['tier'] => {
    if (score >= 75) return 'Skalieren';
    if (score >= 60) return 'Ausbauen';
    if (score >= 40) return 'Beobachten';
    return 'Einstellen';
  };

  const createProject = async (formData: ProjectFormData) => {
    try {
      setError(null);
      const score = calculateScore(formData.metrics);
      const tier = getTierFromScore(score);

      const newProject: Omit<Project, 'id' | 'createdAt' | 'updatedAt'> = {
        name: formData.name,
        description: formData.description,
        status: formData.status,
        tier,
        metrics: formData.metrics,
        overallScore: score,
        tags: formData.tags,
        notes: formData.notes,
      };

      const created = await db.createProject(newProject);
      setProjects([...projects, created]);
      return created;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fehler beim Erstellen des Projekts';
      setError(message);
      throw err;
    }
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    try {
      setError(null);
      
      // Recalculate score if metrics changed
      let finalUpdates = { ...updates };
      if (updates.metrics) {
        const score = calculateScore(updates.metrics);
        const tier = getTierFromScore(score);
        finalUpdates.overallScore = score;
        finalUpdates.tier = tier;
      }

      const updated = await db.updateProject(id, finalUpdates);
      setProjects(projects.map(p => (p.id === id ? updated : p)));
      if (selectedProject?.id === id) {
        setSelectedProject(updated);
      }
      return updated;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fehler beim Aktualisieren des Projekts';
      setError(message);
      throw err;
    }
  };

  const deleteProject = async (id: string) => {
    try {
      setError(null);
      await db.deleteProject(id);
      setProjects(projects.filter(p => p.id !== id));
      if (selectedProject?.id === id) {
        setSelectedProject(null);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fehler beim Löschen des Projekts';
      setError(message);
      throw err;
    }
  };

  const importProjects = async (newProjects: Project[]) => {
    try {
      setError(null);
      // Clear existing and add new projects
      for (const p of projects) {
        await db.deleteProject(p.id);
      }
      for (const p of newProjects) {
        await db.createProject(p);
      }
      setProjects(newProjects);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fehler beim Importieren';
      setError(message);
      throw err;
    }
  };

  const clearAllData = async () => {
    try {
      setError(null);
      for (const p of projects) {
        await db.deleteProject(p.id);
      }
      setProjects([]);
      setSelectedProject(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fehler beim Löschen';
      setError(message);
      throw err;
    }
  };

  const value: DashboardContextType = {
    projects,
    loading,
    error,
    selectedProject,
    setSelectedProject,
    refreshProjects,
    createProject: async (p) => {
      const formData: ProjectFormData = {
        name: p.name,
        description: p.description,
        status: p.status,
        metrics: p.metrics,
        tags: p.tags,
        notes: p.notes,
      };
      await createProject(formData);
    },
    updateProject,
    deleteProject,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
};

type PageType = 'dashboard' | 'details' | 'benchmark' | 'settings' | 'create';

// Main App component
const App: React.FC = () => {
  const { projects, loading, error, deleteProject, refreshProjects } = useDashboard();
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
    setCurrentPage('details');
  };

  const handleCreateNew = async (formData: ProjectFormData) => {
    const score = calculateScore(formData.metrics);
    const tier = getTierFromScore(score);

    const newProject: Omit<Project, 'id' | 'createdAt' | 'updatedAt'> = {
      name: formData.name,
      description: formData.description,
      status: formData.status,
      tier,
      metrics: formData.metrics,
      overallScore: score,
      tags: formData.tags,
      notes: formData.notes,
    };

    const created = await db.createProject(newProject);
    await refreshProjects();
    setCurrentPage('dashboard');
  };

  const handleUpdateProject = async (project: Project) => {
    const score = calculateScore(project.metrics);
    const tier = getTierFromScore(score);

    await db.updateProject(project.id, {
      ...project,
      overallScore: score,
      tier,
    });
    await refreshProjects();
    setCurrentPage('dashboard');
  };

  const calculateScore = (metrics: ProjectMetrics): number => {
    const weights = {
      automatisierung: 0.10,
      aufwand: 0.10,
      umsatz: 0.20,
      skalierbarkeit: 0.15,
      konkurrenz: 0.10,
      entwicklungspotential: 0.10,
      zukunftsfaehigkeit: 0.10,
      roi: 0.15,
    };

    const normalized = {
      automatisierung: metrics.automatisierung,
      aufwand: Math.min((metrics.aufwand / 40) * 100, 100),
      umsatz: Math.min((metrics.umsatz / 100000) * 100, 100),
      skalierbarkeit: (metrics.skalierbarkeit / 10) * 100,
      konkurrenz: (metrics.konkurrenz / 10) * 100,
      entwicklungspotential: (metrics.entwicklungspotential / 10) * 100,
      zukunftsfaehigkeit: (metrics.zukunftsfaehigkeit / 10) * 100,
      roi: metrics.roi,
    };

    const score =
      (normalized.automatisierung * weights.automatisierung) +
      (normalized.aufwand * weights.aufwand) +
      (normalized.umsatz * weights.umsatz) +
      (normalized.skalierbarkeit * weights.skalierbarkeit) +
      (normalized.konkurrenz * weights.konkurrenz) +
      (normalized.entwicklungspotential * weights.entwicklungspotential) +
      (normalized.zukunftsfaehigkeit * weights.zukunftsfaehigkeit) +
      (normalized.roi * weights.roi);

    return Math.round(score);
  };

  const getTierFromScore = (score: number): Project['tier'] => {
    if (score >= 75) return 'Skalieren';
    if (score >= 60) return 'Ausbauen';
    if (score >= 40) return 'Beobachten';
    return 'Einstellen';
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-800/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-8">
              <div>
                <h1 className="text-2xl font-bold text-white">Auvion Dashboard</h1>
                <p className="text-sm text-slate-400">Projekt- und Scoring-Management</p>
              </div>
              
              {/* Navigation */}
              <nav className="hidden md:flex gap-1">
                {[
                  { label: '📊 Dashboard', page: 'dashboard' as PageType },
                  { label: '📈 Benchmarking', page: 'benchmark' as PageType },
                  { label: '⚙️ Einstellungen', page: 'settings' as PageType },
                ].map(({ label, page }) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === page
                        ? 'bg-blue-600/30 text-blue-300'
                        : 'text-slate-400 hover:text-slate-300 hover:bg-slate-700/30'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </nav>
            </div>

            <div className="flex items-center gap-4">
              {currentPage === 'dashboard' && (
                <button
                  onClick={() => setCurrentPage('create')}
                  className="px-4 py-2 rounded-lg bg-blue-600/20 border border-blue-500/30 hover:bg-blue-600/30 text-blue-300 transition-colors text-sm font-medium"
                >
                  + Neues Projekt
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="mb-6 bg-red-900/20 border border-red-500/30 rounded-lg p-4 text-red-300">
            <p className="font-medium">Fehler: {error}</p>
            <button
              onClick={refreshProjects}
              className="mt-2 text-sm underline hover:no-underline"
            >
              Erneut versuchen
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="text-slate-400 text-center">
              <div className="animate-spin text-3xl mb-2">⏳</div>
              <p>Lädt Projekte...</p>
            </div>
          </div>
        ) : (
          <>
            {currentPage === 'dashboard' && (
              <Dashboard
                projects={projects}
                onSelectProject={handleSelectProject}
                loading={loading}
                error={error}
              />
            )}

            {currentPage === 'details' && selectedProject && (
              <ProjectDetails
                project={selectedProject}
                onSave={handleUpdateProject}
                onDelete={async (id) => {
                  await deleteProject(id);
                  setCurrentPage('dashboard');
                }}
                onClose={() => setCurrentPage('dashboard')}
              />
            )}

            {currentPage === 'benchmark' && (
              <BenchmarkPage projects={projects} />
            )}

            {currentPage === 'settings' && (
              <SettingsPage
                projects={projects}
                onProjectsImported={async (imported) => {
                  await Promise.all(
                    projects.map(p => db.deleteProject(p.id))
                  );
                  for (const p of imported) {
                    await db.createProject(p);
                  }
                  await refreshProjects();
                }}
                onDataCleared={async () => {
                  await Promise.all(
                    projects.map(p => db.deleteProject(p.id))
                  );
                  await refreshProjects();
                }}
              />
            )}

            {currentPage === 'create' && (
              <div className="max-w-4xl mx-auto">
                <button
                  onClick={() => setCurrentPage('dashboard')}
                  className="mb-6 px-4 py-2 text-slate-400 hover:text-slate-300 hover:bg-slate-800/50 rounded-lg transition-colors"
                >
                  ← Zurück
                </button>
                <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-8 backdrop-blur-sm">
                  <h2 className="text-2xl font-bold text-white mb-6">Neues Projekt erstellen</h2>
                  <ProjectForm
                    onSubmit={handleCreateNew}
                    onCancel={() => setCurrentPage('dashboard')}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700/50 bg-slate-800/30 mt-16">
        <div className="max-w-7xl mx-auto px-6 py-4 text-center text-sm text-slate-500">
          <p>© 2024 Auvion Dashboard • Built with React + TypeScript + Recharts</p>
        </div>
      </footer>
    </div>
  );
};

export default App;

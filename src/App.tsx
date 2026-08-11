/**
 * Main application component
 * Manages global state for projects, navigation, and context
 * Phase 2: Integrated navigation, theming, benchmarking, and settings
 */

import React, { useState, useEffect, ReactNode } from 'react';
import { Project } from '../shared/types';
import { DashboardContextType } from './types';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import ProjectDetails from './pages/ProjectDetails';
import BenchmarkPage from './pages/BenchmarkPage';
import SettingsPage from './pages/SettingsPage';
import ProjectForm, { ProjectFormData } from './components/ProjectForm';
import { db } from './services/db';
import { calculateScore, getTierFromScore } from './services/scoring-engine';
import {
  importProjectsJSON,
  importProjectsCSV,
  createBackup,
  downloadFile,
} from './services/export';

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
      // No return to match DashboardContextType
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

type PageType = 'dashboard' | 'project-details' | 'benchmarking' | 'settings' | 'create';

// Internal app component (inside ThemeProvider)
const AppContent: React.FC = () => {
  const { projects, loading, error, deleteProject, refreshProjects } = useDashboard();
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
    setCurrentPage('project-details');
  };

  const handleCreateNew = async (formData: ProjectFormData) => {
    try {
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

      await db.createProject(newProject);
      await refreshProjects();
      setCurrentPage('dashboard');
    } catch (err) {
      console.error('Failed to create project:', err);
      throw err;
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await deleteProject(id);
      if (selectedProject?.id === id) {
        setCurrentPage('dashboard');
      }
    } catch (err) {
      console.error('Failed to delete project:', err);
      throw err;
    }
  };

  // Handle import: Add projects to database
  const handleImport = async (importedProjects: Project[]) => {
    try {
      for (const project of importedProjects) {
        // Remove id, createdAt, updatedAt to let DB generate them
        const { id, createdAt, updatedAt, ...projectData } = project;
        await db.createProject(projectData as Omit<Project, 'id' | 'createdAt' | 'updatedAt'>);
      }
      await refreshProjects();
    } catch (err) {
      console.error('Failed to import projects:', err);
      throw err;
    }
  };

  // Handle export: Download projects
  const handleExport = async (format: 'json' | 'csv') => {
    try {
      if (format === 'json') {
        const { data, filename } = createBackup(projects);
        downloadFile(filename, data, 'application/json');
      } else if (format === 'csv') {
        // CSV export is handled by SettingsPage
        console.log('CSV export handled by SettingsPage');
      }
    } catch (err) {
      console.error('Failed to export projects:', err);
      throw err;
    }
  };

  // Handle clear data
  const handleDataCleared = async () => {
    try {
      const ids = projects.map(p => p.id);
      for (const id of ids) {
        await db.deleteProject(id);
      }
      await refreshProjects();
      setCurrentPage('dashboard');
    } catch (err) {
      console.error('Failed to clear data:', err);
      throw err;
    }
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
                <p className="text-sm text-slate-400">Projekt- & Scoring-Management</p>
              </div>

              {/* Navigation - Phase 2 */}
              {currentPage !== 'create' && currentPage !== 'project-details' && (
                <Navigation
                  currentPage={currentPage as 'dashboard' | 'benchmarking' | 'settings'}
                  onPageChange={(page) => setCurrentPage(page)}
                />
              )}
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
              {projects.length > 0 && (
                <span className="text-xs text-slate-500">
                  {projects.length} Projekt{projects.length !== 1 ? 'e' : ''}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="mb-6 bg-red-900/20 border border-red-500/30 rounded-lg p-4 text-red-300">
            <p className="font-medium">⚠️ Fehler: {error}</p>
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
            {/* Dashboard Page */}
            {currentPage === 'dashboard' && (
              <Dashboard
                projects={projects}
                onSelectProject={handleSelectProject}
                loading={loading}
                error={error}
              />
            )}

            {/* Project Details Page */}
            {currentPage === 'project-details' && selectedProject && (
              <ProjectDetails
                project={selectedProject}
                onSave={async (project) => {
                  // Project is already saved via auto-save in ProjectDetails
                }}
                onDelete={handleDeleteProject}
                onClose={() => setCurrentPage('dashboard')}
              />
            )}

            {/* Benchmarking Page - Phase 2 */}
            {currentPage === 'benchmarking' && (
              <BenchmarkPage projects={projects} />
            )}

            {/* Settings Page - Phase 2 */}
            {currentPage === 'settings' && (
              <SettingsPage
                projects={projects}
                onProjectsImported={handleImport}
                onDataCleared={handleDataCleared}
              />
            )}

            {/* Create Project Page */}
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
          <p>© 2024 Auvion Dashboard • Phase 1: CRUD + Scoring • Phase 2: Benchmarking, Settings, Theme • Built with React + TypeScript</p>
        </div>
      </footer>
    </div>
  );
};

// Main App component with ThemeProvider wrapper
const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
};

export default App;

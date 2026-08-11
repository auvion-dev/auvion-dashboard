/**
 * Main application layout and context provider
 * Manages global state for projects and UI
 */

import React, { useState, useEffect, ReactNode } from 'react';
import { Project, ProjectMetrics } from '../shared/types';
import { DashboardContextType } from './types';
import Dashboard from './components/Dashboard';
import ProjectDetails from './pages/ProjectDetails';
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

  const createProject = async (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setError(null);
      const newProject = await db.createProject(project);
      setProjects([...projects, newProject]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fehler beim Erstellen des Projekts';
      setError(message);
      throw err;
    }
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    try {
      setError(null);
      const updated = await db.updateProject(id, updates);
      setProjects(projects.map(p => (p.id === id ? updated : p)));
      if (selectedProject?.id === id) {
        setSelectedProject(updated);
      }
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
    createProject,
    updateProject,
    deleteProject,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
};

// Main App component
const App: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  return (
    <DashboardProvider>
      <div className="min-h-screen bg-slate-900 text-slate-100">
        {/* Header */}
        <header className="border-b border-slate-700/50 bg-slate-800/50 backdrop-blur-sm sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-white">Auvion Dashboard</h1>
                <p className="text-sm text-slate-400">Projekt- und Scoring-Management</p>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setSelectedProject(null)}
                  className="px-4 py-2 rounded-lg bg-blue-600/20 border border-blue-500/30 hover:bg-blue-600/30 text-blue-300 transition-colors text-sm font-medium"
                >
                  + Neues Projekt
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="max-w-7xl mx-auto px-6 py-8">
          {selectedProject ? (
            <ProjectDetails
              project={selectedProject}
              onSave={async (project) => {
                // Handle save
              }}
              onDelete={async () => {
                setSelectedProject(null);
              }}
              onClose={() => setSelectedProject(null)}
            />
          ) : (
            <Dashboard
              projects={[]}
              onSelectProject={setSelectedProject}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-700/50 bg-slate-800/30 mt-16">
          <div className="max-w-7xl mx-auto px-6 py-4 text-center text-sm text-slate-500">
            <p>© 2024 Auvion Dashboard • Built with React + TypeScript</p>
          </div>
        </footer>
      </div>
    </DashboardProvider>
  );
};

export default App;

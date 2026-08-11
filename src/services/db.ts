/**
 * Database adapter
 * Abstracts Electron IPC and localStorage for browser-based fallback
 * Provides full CRUD operations for projects
 */

import { Project, ProjectMetrics, Scoring, DatabaseAdapter } from '../../shared/types';

// Generate unique ID
const generateId = (): string => {
  return `project_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Default hourly rate from environment
const DEFAULT_HOURLY_RATE = parseInt(process.env.VITE_DEFAULT_HOURLY_RATE || '50');

// Detect if we're in Electron or browser
const isElectron = (): boolean => {
  return typeof window !== 'undefined' && 
         (window as any).electron !== undefined &&
         typeof (window as any).electron.ipcRenderer !== 'undefined';
};

// IPC-based adapter for Electron main process
class ElectronDatabaseAdapter implements DatabaseAdapter {
  async getProjects(): Promise<Project[]> {
    try {
      return await (window as any).electron.ipcRenderer.invoke('db:getProjects');
    } catch (error) {
      console.error('IPC error (getProjects):', error);
      // Fallback to localStorage
      return this.getProjectsFromLocalStorage();
    }
  }

  async getProject(id: string): Promise<Project | null> {
    try {
      return await (window as any).electron.ipcRenderer.invoke('db:getProject', id);
    } catch (error) {
      const projects = this.getProjectsFromLocalStorage();
      return projects.find(p => p.id === id) || null;
    }
  }

  async createProject(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
    const newProject: Project = {
      ...project,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      return await (window as any).electron.ipcRenderer.invoke('db:createProject', newProject);
    } catch (error) {
      // Fallback to localStorage
      this.saveProjectToLocalStorage(newProject);
      return newProject;
    }
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project> {
    const updated: Project = {
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    } as Project;

    try {
      return await (window as any).electron.ipcRenderer.invoke('db:updateProject', id, updated);
    } catch (error) {
      // Fallback to localStorage
      this.updateProjectInLocalStorage(id, updated);
      return updated;
    }
  }

  async deleteProject(id: string): Promise<void> {
    try {
      await (window as any).electron.ipcRenderer.invoke('db:deleteProject', id);
    } catch (error) {
      // Fallback to localStorage
      this.deleteProjectFromLocalStorage(id);
    }
  }

  async getScoring(): Promise<Scoring> {
    try {
      return await (window as any).electron.ipcRenderer.invoke('db:getScoring');
    } catch (error) {
      return this.getDefaultScoring();
    }
  }

  async updateScoring(scoring: Scoring): Promise<void> {
    try {
      await (window as any).electron.ipcRenderer.invoke('db:updateScoring', scoring);
    } catch (error) {
      console.error('Failed to update scoring:', error);
    }
  }

  // LocalStorage fallback methods
  private getProjectsFromLocalStorage(): Project[] {
    try {
      const data = localStorage.getItem('auvion_projects');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to read from localStorage:', error);
      return [];
    }
  }

  private saveProjectToLocalStorage(project: Project): void {
    try {
      const projects = this.getProjectsFromLocalStorage();
      projects.push(project);
      localStorage.setItem('auvion_projects', JSON.stringify(projects));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  }

  private updateProjectInLocalStorage(id: string, updated: Partial<Project>): void {
    try {
      const projects = this.getProjectsFromLocalStorage();
      const index = projects.findIndex(p => p.id === id);
      if (index !== -1) {
        projects[index] = { ...projects[index], ...updated };
        localStorage.setItem('auvion_projects', JSON.stringify(projects));
      }
    } catch (error) {
      console.error('Failed to update localStorage:', error);
    }
  }

  private deleteProjectFromLocalStorage(id: string): void {
    try {
      const projects = this.getProjectsFromLocalStorage().filter(p => p.id !== id);
      localStorage.setItem('auvion_projects', JSON.stringify(projects));
    } catch (error) {
      console.error('Failed to delete from localStorage:', error);
    }
  }

  private getDefaultScoring(): Scoring {
    return {
      weights: {
        automatisierung: 0.10,
        aufwand: 0.10,
        umsatz: 0.20,
        skalierbarkeit: 0.15,
        konkurrenz: 0.10,
        entwicklungspotential: 0.10,
        zukunftsfaehigkeit: 0.10,
        roi: 0.15,
      },
      version: 1,
    };
  }
}

// Pure localStorage-based adapter for browser
class LocalStorageDatabaseAdapter implements DatabaseAdapter {
  private readonly PROJECTS_KEY = 'auvion_projects';
  private readonly SCORING_KEY = 'auvion_scoring';

  async getProjects(): Promise<Project[]> {
    try {
      const data = localStorage.getItem(this.PROJECTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to load projects from localStorage:', error);
      return [];
    }
  }

  async getProject(id: string): Promise<Project | null> {
    try {
      const projects = await this.getProjects();
      return projects.find(p => p.id === id) || null;
    } catch (error) {
      console.error('Failed to get project:', error);
      return null;
    }
  }

  async createProject(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
    const newProject: Project = {
      ...project,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      const projects = await this.getProjects();
      projects.push(newProject);
      localStorage.setItem(this.PROJECTS_KEY, JSON.stringify(projects));
      return newProject;
    } catch (error) {
      console.error('Failed to create project:', error);
      throw new Error('Fehler beim Erstellen des Projekts');
    }
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project> {
    try {
      const projects = await this.getProjects();
      const index = projects.findIndex(p => p.id === id);

      if (index === -1) {
        throw new Error(`Projekt mit ID ${id} nicht gefunden`);
      }

      const updated: Project = {
        ...projects[index],
        ...updates,
        id,
        updatedAt: new Date().toISOString(),
      };

      projects[index] = updated;
      localStorage.setItem(this.PROJECTS_KEY, JSON.stringify(projects));
      return updated;
    } catch (error) {
      console.error('Failed to update project:', error);
      throw error instanceof Error ? error : new Error('Fehler beim Aktualisieren des Projekts');
    }
  }

  async deleteProject(id: string): Promise<void> {
    try {
      const projects = await this.getProjects();
      const filtered = projects.filter(p => p.id !== id);
      localStorage.setItem(this.PROJECTS_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Failed to delete project:', error);
      throw new Error('Fehler beim Löschen des Projekts');
    }
  }

  async getScoring(): Promise<Scoring> {
    try {
      const data = localStorage.getItem(this.SCORING_KEY);
      return data ? JSON.parse(data) : this.getDefaultScoring();
    } catch (error) {
      return this.getDefaultScoring();
    }
  }

  async updateScoring(scoring: Scoring): Promise<void> {
    try {
      localStorage.setItem(this.SCORING_KEY, JSON.stringify(scoring));
    } catch (error) {
      console.error('Failed to update scoring:', error);
      throw new Error('Fehler beim Speichern der Bewertungsgewichte');
    }
  }

  private getDefaultScoring(): Scoring {
    return {
      weights: {
        automatisierung: 0.10,
        aufwand: 0.10,
        umsatz: 0.20,
        skalierbarkeit: 0.15,
        konkurrenz: 0.10,
        entwicklungspotential: 0.10,
        zukunftsfaehigkeit: 0.10,
        roi: 0.15,
      },
      version: 1,
    };
  }
}

// Factory function to create appropriate adapter
const createDatabaseAdapter = (): DatabaseAdapter => {
  if (isElectron()) {
    return new ElectronDatabaseAdapter();
  }
  return new LocalStorageDatabaseAdapter();
};

// Export singleton instance
export const db = createDatabaseAdapter();

// Export for testing
export { ElectronDatabaseAdapter, LocalStorageDatabaseAdapter };

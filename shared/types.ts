/**
 * Shared TypeScript interfaces for Auvion Dashboard
 * Used across Electron main process, renderer, and browser
 */

export interface ProjectMetrics {
  automatisierung: number; // 0-100 %
  aufwand: number; // hours/month
  umsatz: number; // EUR
  skalierbarkeit: number; // 1-10
  konkurrenz: number; // 1-10
  entwicklungspotential: number; // 1-10
  zukunftsfaehigkeit: number; // 1-10
  roi: number; // 0-100 %
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'archived' | 'paused';
  tier: 'Skalieren' | 'Ausbauen' | 'Beobachten' | 'Einstellen';
  metrics: ProjectMetrics;
  overallScore: number; // 0-100, calculated
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  tags: string[];
  notes: string;
}

export interface Scoring {
  weights: {
    automatisierung: number;
    aufwand: number;
    umsatz: number;
    skalierbarkeit: number;
    konkurrenz: number;
    entwicklungspotential: number;
    zukunftsfaehigkeit: number;
    roi: number;
  };
  version: number; // For migration tracking
}

export interface DatabaseAdapter {
  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | null>;
  createProject(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project>;
  updateProject(id: string, updates: Partial<Project>): Promise<Project>;
  deleteProject(id: string): Promise<void>;
  getScoring(): Promise<Scoring>;
  updateScoring(scoring: Scoring): Promise<void>;
}

export interface ErrorState {
  message: string;
  code?: string;
  timestamp: number;
}

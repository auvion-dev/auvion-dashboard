/**
 * React component-specific types
 */

import { Project, ProjectMetrics } from '../../shared/types';

export interface DashboardContextType {
  projects: Project[];
  loading: boolean;
  error: string | null;
  selectedProject: Project | null;
  setSelectedProject: (project: Project | null) => void;
  refreshProjects: () => Promise<void>;
  createProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<Project>;
  deleteProject: (id: string) => Promise<void>;
}

export interface ProjectCardProps {
  project: Project;
  onClick: (project: Project) => void;
  isSelected?: boolean;
}

export interface ProjectListProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  selectedProjectId?: string;
  filterTier?: Project['tier'];
}

export interface ScoringPanelProps {
  metrics: ProjectMetrics;
  onChange: (metrics: ProjectMetrics) => void;
  readOnly?: boolean;
}

export interface ScoringDimensionProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
  readOnly?: boolean;
}

export interface ProjectDetailsProps {
  project: Project;
  onSave: (project: Project) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onClose: () => void;
}

export interface DashboardProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  loading?: boolean;
  error?: string | null;
}

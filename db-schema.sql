-- Auvion Dashboard Database Schema
-- SQLite3

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  status TEXT DEFAULT 'active', -- active, paused, archived
  tags TEXT -- comma-separated or JSON array
);

-- Project Metrics (Scoring)
CREATE TABLE IF NOT EXISTS project_metrics (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL UNIQUE,
  
  -- 8 Scoring Dimensions
  automation_percent REAL DEFAULT 0,      -- 0-100% automation level
  effort_hours_month REAL DEFAULT 0,      -- hours/month required
  revenue_eur REAL DEFAULT 0,              -- monthly revenue in €
  scalability_score INTEGER DEFAULT 5,    -- 1-10 scale
  competition_intensity INTEGER DEFAULT 5, -- 1-10 scale (1=low, 10=high)
  dev_potential INTEGER DEFAULT 5,        -- 1-10 scale
  future_readiness INTEGER DEFAULT 5,     -- 1-10 scale (1=outdated, 10=very future-proof)
  
  -- Calculated fields
  roi_percent REAL,                       -- (revenue * 12) / (effort_hours_month * hourly_rate)
  overall_score REAL,                     -- weighted average of all dimensions
  
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Project Steps/Todos
CREATE TABLE IF NOT EXISTS project_steps (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending', -- pending, in_progress, completed
  order_index INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Project Notes / Lessons Learned
CREATE TABLE IF NOT EXISTS project_notes (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT, -- observation, lesson, bug, idea, etc.
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Comparison/Benchmark Results
CREATE TABLE IF NOT EXISTS benchmarks (
  id TEXT PRIMARY KEY,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  name TEXT, -- "2024-Q3 Review" etc.
  projects_ids TEXT, -- JSON array of project IDs compared
  winner_dimensions TEXT, -- JSON: {automation: project_id, revenue: project_id, ...}
  notes TEXT
);

-- Indices for performance
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_project_steps_project ON project_steps(project_id);
CREATE INDEX IF NOT EXISTS idx_project_steps_status ON project_steps(status);
CREATE INDEX IF NOT EXISTS idx_project_notes_project ON project_notes(project_id);
CREATE INDEX IF NOT EXISTS idx_benchmarks_created ON benchmarks(created_at);

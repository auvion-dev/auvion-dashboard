/**
 * SQLite persistence — main process only.
 *
 * `better-sqlite3` is synchronous, which is exactly what we want here: every
 * call already crosses an async IPC boundary, so the renderer stays responsive
 * while the main process does the work without callback plumbing.
 *
 * Conventions:
 *  - `snake_case` columns, `camelCase` in TypeScript; `rowToProject` is the only
 *    place that knows about the mapping.
 *  - Metrics live in flat columns rather than a JSON blob so they stay
 *    queryable and cheap to aggregate later.
 *  - Updates read-modify-write inside a transaction. Slower than a dynamic
 *    `SET` clause, but it keeps column names out of string concatenation and
 *    makes partial nested patches trivial.
 */

import { randomUUID } from 'node:crypto'
import Database from 'better-sqlite3'
import type {
  AuvionBackup,
  ImportResult,
  Project,
  ProjectDraft,
  ProjectPatch,
  ProjectStatus,
  Todo,
  TodoDraft,
  TodoPatch,
  TodoPriority,
} from '../shared/types'

// ---------------------------------------------------------------------------
// Row shapes
// ---------------------------------------------------------------------------

interface ProjectRow {
  id: string
  name: string
  description: string
  category: string
  status: string
  tags: string
  started_at: string
  automation: number
  effort_hours: number
  revenue: number
  cost: number
  scalability: number
  competition: number
  dev_potential: number
  future_readiness: number
  upfront_cost: number
  upfront_hours: number
  notes: string
  created_at: string
  updated_at: string
}

interface TodoRow {
  id: string
  project_id: string
  title: string
  notes: string
  done: number
  priority: string
  due_date: string | null
  position: number
  created_at: string
  completed_at: string | null
}

const PROJECT_STATUSES: readonly ProjectStatus[] = [
  'idea',
  'testing',
  'active',
  'paused',
  'archived',
  'failed',
]

const TODO_PRIORITIES: readonly TodoPriority[] = ['low', 'medium', 'high']

// ---------------------------------------------------------------------------
// Schema
// ---------------------------------------------------------------------------

const SCHEMA_VERSION = 1

const SCHEMA = `
CREATE TABLE IF NOT EXISTS projects (
  id               TEXT PRIMARY KEY,
  name             TEXT    NOT NULL,
  description      TEXT    NOT NULL DEFAULT '',
  category         TEXT    NOT NULL DEFAULT '',
  status           TEXT    NOT NULL DEFAULT 'idea',
  tags             TEXT    NOT NULL DEFAULT '[]',
  started_at       TEXT    NOT NULL,
  automation       REAL    NOT NULL DEFAULT 0,
  effort_hours     REAL    NOT NULL DEFAULT 0,
  revenue          REAL    NOT NULL DEFAULT 0,
  cost             REAL    NOT NULL DEFAULT 0,
  scalability      REAL    NOT NULL DEFAULT 5,
  competition      REAL    NOT NULL DEFAULT 5,
  dev_potential    REAL    NOT NULL DEFAULT 5,
  future_readiness REAL    NOT NULL DEFAULT 5,
  upfront_cost     REAL    NOT NULL DEFAULT 0,
  upfront_hours    REAL    NOT NULL DEFAULT 0,
  notes            TEXT    NOT NULL DEFAULT '',
  created_at       TEXT    NOT NULL,
  updated_at       TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS todos (
  id           TEXT PRIMARY KEY,
  project_id   TEXT    NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title        TEXT    NOT NULL,
  notes        TEXT    NOT NULL DEFAULT '',
  done         INTEGER NOT NULL DEFAULT 0,
  priority     TEXT    NOT NULL DEFAULT 'medium',
  due_date     TEXT,
  position     INTEGER NOT NULL DEFAULT 0,
  created_at   TEXT    NOT NULL,
  completed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_todos_project ON todos (project_id, position);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects (status);
`

// ---------------------------------------------------------------------------
// Coercion helpers
// ---------------------------------------------------------------------------

const nowIso = (): string => new Date().toISOString()

const num = (value: unknown, fallback: number): number => {
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

/** Clamps to a range — keeps a malformed import from poisoning the score. */
const clampNum = (value: unknown, min: number, max: number, fallback: number): number =>
  Math.min(max, Math.max(min, num(value, fallback)))

const str = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : fallback

const isoOr = (value: unknown, fallback: string): string => {
  if (typeof value !== 'string' || !value) return fallback
  return Number.isNaN(new Date(value).getTime()) ? fallback : value
}

const asStatus = (value: unknown): ProjectStatus =>
  PROJECT_STATUSES.includes(value as ProjectStatus) ? (value as ProjectStatus) : 'idea'

const asPriority = (value: unknown): TodoPriority =>
  TODO_PRIORITIES.includes(value as TodoPriority) ? (value as TodoPriority) : 'medium'

/** Tags round-trip as a JSON array; a corrupt value degrades to empty. */
const parseTags = (raw: string): string[] => {
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((t): t is string => typeof t === 'string') : []
  } catch {
    return []
  }
}

const normalizeTags = (tags: unknown): string[] => {
  if (!Array.isArray(tags)) return []
  const cleaned = tags
    .filter((t): t is string => typeof t === 'string')
    .map((t) => t.trim())
    .filter(Boolean)
  return [...new Set(cleaned)]
}

// ---------------------------------------------------------------------------
// Row mapping
// ---------------------------------------------------------------------------

const rowToTodo = (row: TodoRow): Todo => ({
  id: row.id,
  projectId: row.project_id,
  title: row.title,
  notes: row.notes,
  done: row.done === 1,
  priority: asPriority(row.priority),
  dueDate: row.due_date,
  position: row.position,
  createdAt: row.created_at,
  completedAt: row.completed_at,
})

const rowToProject = (row: ProjectRow, todos: Todo[]): Project => ({
  id: row.id,
  name: row.name,
  description: row.description,
  category: row.category,
  status: asStatus(row.status),
  tags: parseTags(row.tags),
  startedAt: row.started_at,
  metrics: {
    automation: row.automation,
    effortHours: row.effort_hours,
    revenue: row.revenue,
    cost: row.cost,
    scalability: row.scalability,
    competition: row.competition,
    devPotential: row.dev_potential,
    futureReadiness: row.future_readiness,
  },
  investment: {
    upfrontCost: row.upfront_cost,
    upfrontHours: row.upfront_hours,
  },
  notes: row.notes,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  todos,
})

/** Applies bounds and defaults to an incoming draft. */
const sanitizeDraft = (draft: ProjectDraft) => ({
  name: str(draft.name).trim() || 'Unbenanntes Projekt',
  description: str(draft.description),
  category: str(draft.category).trim(),
  status: asStatus(draft.status),
  tags: JSON.stringify(normalizeTags(draft.tags)),
  startedAt: isoOr(draft.startedAt, nowIso()),
  automation: clampNum(draft.metrics?.automation, 0, 100, 0),
  effortHours: Math.max(0, num(draft.metrics?.effortHours, 0)),
  revenue: Math.max(0, num(draft.metrics?.revenue, 0)),
  cost: Math.max(0, num(draft.metrics?.cost, 0)),
  scalability: clampNum(draft.metrics?.scalability, 1, 10, 5),
  competition: clampNum(draft.metrics?.competition, 1, 10, 5),
  devPotential: clampNum(draft.metrics?.devPotential, 1, 10, 5),
  futureReadiness: clampNum(draft.metrics?.futureReadiness, 1, 10, 5),
  upfrontCost: Math.max(0, num(draft.investment?.upfrontCost, 0)),
  upfrontHours: Math.max(0, num(draft.investment?.upfrontHours, 0)),
  notes: str(draft.notes),
})

// ---------------------------------------------------------------------------
// Database
// ---------------------------------------------------------------------------

export class AuvionDatabase {
  private readonly db: Database.Database

  constructor(filename: string, options: { verbose?: boolean } = {}) {
    this.db = new Database(filename, {
      verbose: options.verbose ? (message?: unknown) => console.log('[sql]', message) : undefined,
    })

    // WAL keeps reads from blocking writes; both pragmas must precede schema work.
    this.db.pragma('journal_mode = WAL')
    this.db.pragma('foreign_keys = ON')

    this.db.exec(SCHEMA)
    this.migrate()
  }

  /**
   * Schema migrations.
   *
   * `user_version` starts at 0 on a fresh file. `SCHEMA` above is always the
   * current shape, so v1 has nothing to do beyond stamping the version — future
   * versions add an `if (version < n)` block with the necessary `ALTER TABLE`s.
   */
  private migrate(): void {
    const current = Number(this.db.pragma('user_version', { simple: true }))
    if (current >= SCHEMA_VERSION) return
    this.db.pragma(`user_version = ${SCHEMA_VERSION}`)
  }

  close(): void {
    this.db.close()
  }

  // --- Reads --------------------------------------------------------------

  /** Todos for many projects in one query, to avoid an N+1 on the list view. */
  private todosByProject(projectIds: string[]): Map<string, Todo[]> {
    const grouped = new Map<string, Todo[]>()
    if (projectIds.length === 0) return grouped

    const placeholders = projectIds.map(() => '?').join(', ')
    const rows = this.db
      .prepare<string[], TodoRow>(
        `SELECT * FROM todos WHERE project_id IN (${placeholders})
         ORDER BY position ASC, created_at ASC`,
      )
      .all(...projectIds)

    for (const row of rows) {
      const todo = rowToTodo(row)
      const bucket = grouped.get(todo.projectId)
      if (bucket) bucket.push(todo)
      else grouped.set(todo.projectId, [todo])
    }
    return grouped
  }

  listProjects(): Project[] {
    const rows = this.db
      .prepare<[], ProjectRow>('SELECT * FROM projects ORDER BY updated_at DESC')
      .all()
    const todos = this.todosByProject(rows.map((r) => r.id))
    return rows.map((row) => rowToProject(row, todos.get(row.id) ?? []))
  }

  getProject(id: string): Project | null {
    const row = this.db
      .prepare<[string], ProjectRow>('SELECT * FROM projects WHERE id = ?')
      .get(id)
    if (!row) return null

    const todoRows = this.db
      .prepare<[string], TodoRow>(
        'SELECT * FROM todos WHERE project_id = ? ORDER BY position ASC, created_at ASC',
      )
      .all(id)
    return rowToProject(row, todoRows.map(rowToTodo))
  }

  // --- Writes -------------------------------------------------------------

  createProject(draft: ProjectDraft): Project {
    const id = randomUUID()
    const timestamp = nowIso()
    const values = sanitizeDraft(draft)

    this.db
      .prepare(
        `INSERT INTO projects (
           id, name, description, category, status, tags, started_at,
           automation, effort_hours, revenue, cost,
           scalability, competition, dev_potential, future_readiness,
           upfront_cost, upfront_hours, notes, created_at, updated_at
         ) VALUES (
           @id, @name, @description, @category, @status, @tags, @startedAt,
           @automation, @effortHours, @revenue, @cost,
           @scalability, @competition, @devPotential, @futureReadiness,
           @upfrontCost, @upfrontHours, @notes, @createdAt, @updatedAt
         )`,
      )
      .run({ ...values, id, createdAt: timestamp, updatedAt: timestamp })

    const created = this.getProject(id)
    if (!created) throw new Error('Projekt konnte nach dem Anlegen nicht gelesen werden.')
    return created
  }

  /**
   * Read-modify-write inside a transaction.
   *
   * The merge happens in JS so nested partial patches (a single slider) work
   * without generating SQL dynamically.
   */
  updateProject(id: string, patch: ProjectPatch): Project {
    const apply = this.db.transaction((): Project => {
      const existing = this.getProject(id)
      if (!existing) throw new Error(`Projekt ${id} existiert nicht.`)

      const merged: ProjectDraft = {
        name: patch.name ?? existing.name,
        description: patch.description ?? existing.description,
        category: patch.category ?? existing.category,
        status: patch.status ?? existing.status,
        tags: patch.tags ?? existing.tags,
        startedAt: patch.startedAt ?? existing.startedAt,
        notes: patch.notes ?? existing.notes,
        metrics: { ...existing.metrics, ...patch.metrics },
        investment: { ...existing.investment, ...patch.investment },
      }
      const values = sanitizeDraft(merged)

      this.db
        .prepare(
          `UPDATE projects SET
             name = @name, description = @description, category = @category,
             status = @status, tags = @tags, started_at = @startedAt,
             automation = @automation, effort_hours = @effortHours,
             revenue = @revenue, cost = @cost,
             scalability = @scalability, competition = @competition,
             dev_potential = @devPotential, future_readiness = @futureReadiness,
             upfront_cost = @upfrontCost, upfront_hours = @upfrontHours,
             notes = @notes, updated_at = @updatedAt
           WHERE id = @id`,
        )
        .run({ ...values, id, updatedAt: nowIso() })

      const updated = this.getProject(id)
      if (!updated) throw new Error(`Projekt ${id} konnte nicht aktualisiert werden.`)
      return updated
    })

    return apply()
  }

  /** Todos disappear with the project via `ON DELETE CASCADE`. */
  deleteProject(id: string): void {
    const result = this.db.prepare('DELETE FROM projects WHERE id = ?').run(id)
    if (result.changes === 0) throw new Error(`Projekt ${id} existiert nicht.`)
  }

  /** Deep copy, including todos (reset to "not done") under a "(Kopie)" name. */
  duplicateProject(id: string): Project {
    const copy = this.db.transaction((): Project => {
      const source = this.getProject(id)
      if (!source) throw new Error(`Projekt ${id} existiert nicht.`)

      const created = this.createProject({
        name: `${source.name} (Kopie)`,
        description: source.description,
        category: source.category,
        status: 'idea',
        tags: source.tags,
        startedAt: nowIso(),
        metrics: source.metrics,
        investment: source.investment,
        notes: source.notes,
      })

      for (const todo of source.todos) {
        this.createTodo(created.id, {
          title: todo.title,
          notes: todo.notes,
          done: false,
          priority: todo.priority,
          dueDate: todo.dueDate,
          position: todo.position,
        })
      }

      const result = this.getProject(created.id)
      if (!result) throw new Error('Kopie konnte nicht gelesen werden.')
      return result
    })

    return copy()
  }

  // --- Todos --------------------------------------------------------------

  createTodo(projectId: string, draft: TodoDraft): Todo {
    const exists = this.db
      .prepare<[string], { id: string }>('SELECT id FROM projects WHERE id = ?')
      .get(projectId)
    if (!exists) throw new Error(`Projekt ${projectId} existiert nicht.`)

    const id = randomUUID()
    const done = Boolean(draft.done)

    // Append to the end unless an explicit position was supplied.
    const position =
      draft.position ??
      (this.db
        .prepare<[string], { next: number }>(
          'SELECT COALESCE(MAX(position), -1) + 1 AS next FROM todos WHERE project_id = ?',
        )
        .get(projectId)?.next ??
        0)

    this.db
      .prepare(
        `INSERT INTO todos (
           id, project_id, title, notes, done, priority, due_date,
           position, created_at, completed_at
         ) VALUES (
           @id, @projectId, @title, @notes, @done, @priority, @dueDate,
           @position, @createdAt, @completedAt
         )`,
      )
      .run({
        id,
        projectId,
        title: str(draft.title).trim() || 'Neue Aufgabe',
        notes: str(draft.notes),
        done: done ? 1 : 0,
        priority: asPriority(draft.priority),
        dueDate: draft.dueDate ? isoOr(draft.dueDate, nowIso()) : null,
        position,
        createdAt: nowIso(),
        completedAt: done ? nowIso() : null,
      })

    const created = this.findTodo(id)
    if (!created) throw new Error('Aufgabe konnte nach dem Anlegen nicht gelesen werden.')
    return created
  }

  private findTodo(id: string): Todo | null {
    const row = this.db.prepare<[string], TodoRow>('SELECT * FROM todos WHERE id = ?').get(id)
    return row ? rowToTodo(row) : null
  }

  updateTodo(id: string, patch: TodoPatch): Todo {
    const apply = this.db.transaction((): Todo => {
      const existing = this.findTodo(id)
      if (!existing) throw new Error(`Aufgabe ${id} existiert nicht.`)

      const done = patch.done ?? existing.done
      // `completedAt` is derived from the done flag so the two can't disagree;
      // an existing timestamp is preserved across unrelated edits.
      const completedAt = done ? (existing.completedAt ?? nowIso()) : null

      this.db
        .prepare(
          `UPDATE todos SET
             title = @title, notes = @notes, done = @done, priority = @priority,
             due_date = @dueDate, position = @position, completed_at = @completedAt
           WHERE id = @id`,
        )
        .run({
          id,
          title: str(patch.title ?? existing.title).trim() || existing.title,
          notes: str(patch.notes ?? existing.notes),
          done: done ? 1 : 0,
          priority: asPriority(patch.priority ?? existing.priority),
          dueDate:
            patch.dueDate === undefined
              ? existing.dueDate
              : patch.dueDate
                ? isoOr(patch.dueDate, nowIso())
                : null,
          position: num(patch.position ?? existing.position, existing.position),
          completedAt,
        })

      const updated = this.findTodo(id)
      if (!updated) throw new Error(`Aufgabe ${id} konnte nicht aktualisiert werden.`)
      return updated
    })

    return apply()
  }

  deleteTodo(id: string): void {
    const result = this.db.prepare('DELETE FROM todos WHERE id = ?').run(id)
    if (result.changes === 0) throw new Error(`Aufgabe ${id} existiert nicht.`)
  }

  /** Rewrites `position` to match the supplied display order. */
  reorderTodos(projectId: string, orderedIds: string[]): void {
    const statement = this.db.prepare(
      'UPDATE todos SET position = ? WHERE id = ? AND project_id = ?',
    )
    const apply = this.db.transaction((ids: string[]) => {
      ids.forEach((id, index) => statement.run(index, id, projectId))
    })
    apply(orderedIds)
  }

  // --- Backup -------------------------------------------------------------

  exportAll(): AuvionBackup {
    return {
      version: 1,
      exportedAt: nowIso(),
      projects: this.listProjects(),
    }
  }

  /**
   * Merges a backup into the current database.
   *
   * Existing ids are skipped rather than overwritten — an import should never
   * silently destroy local work. Re-importing the same file is therefore a no-op.
   */
  importAll(backup: AuvionBackup): ImportResult {
    const projects = Array.isArray(backup?.projects) ? backup.projects : []
    let imported = 0
    let skipped = 0

    const apply = this.db.transaction(() => {
      for (const project of projects) {
        const existing =
          typeof project?.id === 'string'
            ? this.db
                .prepare<[string], { id: string }>('SELECT id FROM projects WHERE id = ?')
                .get(project.id)
            : undefined

        if (existing) {
          skipped += 1
          continue
        }

        const created = this.createProject({
          name: str(project?.name, 'Importiertes Projekt'),
          description: str(project?.description),
          category: str(project?.category),
          status: asStatus(project?.status),
          tags: normalizeTags(project?.tags),
          startedAt: isoOr(project?.startedAt, nowIso()),
          metrics: project?.metrics ?? ({} as Project['metrics']),
          investment: project?.investment ?? ({} as Project['investment']),
          notes: str(project?.notes),
        })

        for (const todo of Array.isArray(project?.todos) ? project.todos : []) {
          this.createTodo(created.id, {
            title: str(todo?.title, 'Aufgabe'),
            notes: str(todo?.notes),
            done: Boolean(todo?.done),
            priority: asPriority(todo?.priority),
            dueDate: typeof todo?.dueDate === 'string' ? todo.dueDate : null,
          })
        }
        imported += 1
      }
    })

    apply()
    return { imported, skipped }
  }

  /** True when the database has no projects — used to gate demo seeding. */
  isEmpty(): boolean {
    const row = this.db
      .prepare<[], { count: number }>('SELECT COUNT(*) AS count FROM projects')
      .get()
    return (row?.count ?? 0) === 0
  }
}

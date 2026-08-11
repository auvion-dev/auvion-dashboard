import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import Database from 'better-sqlite3'

let mainWindow: BrowserWindow | null = null
let db: Database.Database

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      contextIsolation: true,
      enableRemoteModule: false,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.js')
    }
  })

  const isDev = !app.isPackaged
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function initDatabase() {
  const dbPath = path.join(app.getPath('userData'), 'auvion.db')
  db = new Database(dbPath)
  
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'active'
    );

    CREATE TABLE IF NOT EXISTS project_metrics (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL UNIQUE,
      automation_percent REAL DEFAULT 0,
      effort_hours_month REAL DEFAULT 0,
      revenue_eur REAL DEFAULT 0,
      scalability_score INTEGER DEFAULT 5,
      competition_intensity INTEGER DEFAULT 5,
      dev_potential INTEGER DEFAULT 5,
      future_readiness INTEGER DEFAULT 5,
      investment_eur REAL DEFAULT 0,
      hourly_rate_eur REAL DEFAULT 50,
      roi_percent REAL,
      overall_score REAL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS project_todos (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      title TEXT NOT NULL,
      completed BOOLEAN DEFAULT 0,
      order_index INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS project_notes (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );
  `)
}

ipcMain.handle('db:query', (event, sql: string, params: any[]) => {
  try {
    const stmt = db.prepare(sql)
    return stmt.all(...params)
  } catch (error) {
    console.error('DB Error:', error)
    throw error
  }
})

ipcMain.handle('db:run', (event, sql: string, params: any[]) => {
  try {
    const stmt = db.prepare(sql)
    const result = stmt.run(...params)
    return { lastID: result.lastInsertRowid, changes: result.changes }
  } catch (error) {
    console.error('DB Error:', error)
    throw error
  }
})

app.on('ready', () => {
  initDatabase()
  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (mainWindow === null) createWindow()
})

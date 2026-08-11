/**
 * Export/Import Service for Auvion Dashboard
 * Handles JSON/CSV export, import, backup, and restore
 */

import { Project } from '../../shared/types'

export interface ExportFormat {
  version: string
  exportDate: string
  projectCount: number
  projects: Project[]
}

/**
 * Export projects to JSON format
 */
export const exportProjectsJSON = (projects: Project[]): string => {
  const exportData: ExportFormat = {
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    projectCount: projects.length,
    projects,
  }
  return JSON.stringify(exportData, null, 2)
}

/**
 * Export projects to CSV format
 */
export const exportProjectsCSV = (projects: Project[]): string => {
  if (projects.length === 0) return ''

  const headers = [
    'Name',
    'Beschreibung',
    'Status',
    'Tier',
    'Score',
    'Automatisierung (%)',
    'Aufwand (h)',
    'Umsatz (€)',
    'Skalierbarkeit',
    'Konkurrenz',
    'Dev-Potential',
    'Zukunftsfähigkeit',
    'Investment (€)',
    'Stundensatz (€/h)',
    'ROI (%)',
  ]

  const rows = projects.map((p) => [
    `"${p.name}"`,
    `"${p.description}"`,
    p.status,
    p.tier,
    p.overallScore?.toFixed(1) || '0',
    p.metrics.automatisierung?.toFixed(0) || '0',
    p.metrics.aufwand?.toFixed(0) || '0',
    p.metrics.umsatz?.toFixed(0) || '0',
    p.metrics.skalierbarkeit?.toFixed(0) || '0',
    p.metrics.konkurrenz?.toFixed(0) || '0',
    p.metrics.entwicklungspotential?.toFixed(0) || '0',
    p.metrics.zukunftsfahigkeit?.toFixed(0) || '0',
    p.metrics.investment_eur?.toFixed(0) || '0',
    p.metrics.hourly_rate_eur?.toFixed(0) || '50',
    p.metrics.roi_percent?.toFixed(0) || '0',
  ])

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
}

/**
 * Import projects from JSON
 */
export const importProjectsJSON = (jsonString: string): Project[] => {
  try {
    const data = JSON.parse(jsonString) as ExportFormat
    if (!Array.isArray(data.projects)) {
      throw new Error('Ungültiges JSON-Format: "projects" muss ein Array sein')
    }
    return data.projects
  } catch (error) {
    throw new Error(`JSON Import fehlgeschlagen: ${error instanceof Error ? error.message : 'Unbekannter Fehler'}`)
  }
}

/**
 * Import projects from CSV
 */
export const importProjectsCSV = (csvString: string): Project[] => {
  try {
    const lines = csvString.split('\n').filter((line) => line.trim())
    if (lines.length < 2) {
      throw new Error('CSV muss mindestens einen Header und eine Datenzeile enthalten')
    }

    const headers = lines[0].split(',').map((h) => h.trim())
    const projects: Project[] = []

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map((v) => v.trim().replace(/^"|"$/g, ''))

      if (values.length < headers.length) {
        console.warn(`Zeile ${i} übersprungen: Nicht genug Spalten`)
        continue
      }

      const project: Project = {
        id: `project_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: values[0],
        description: values[1],
        status: (values[2] as 'active' | 'paused' | 'archived') || 'active',
        tier: (values[3] as 'Skalieren' | 'Ausbauen' | 'Beobachten' | 'Einstellen') || 'Beobachten',
        overallScore: parseFloat(values[4]) || 0,
        metrics: {
          automatisierung: parseFloat(values[5]) || 0,
          aufwand: parseFloat(values[6]) || 0,
          umsatz: parseFloat(values[7]) || 0,
          skalierbarkeit: parseFloat(values[8]) || 5,
          konkurrenz: parseFloat(values[9]) || 5,
          entwicklungspotential: parseFloat(values[10]) || 5,
          zukunftsfahigkeit: parseFloat(values[11]) || 5,
          investment_eur: parseFloat(values[12]) || 0,
          hourly_rate_eur: parseFloat(values[13]) || 50,
          roi_percent: parseFloat(values[14]) || 0,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      projects.push(project)
    }

    return projects
  } catch (error) {
    throw new Error(`CSV Import fehlgeschlagen: ${error instanceof Error ? error.message : 'Unbekannter Fehler'}`)
  }
}

/**
 * Create a backup with timestamp
 */
export const createBackup = (projects: Project[]): { filename: string; data: string } => {
  const now = new Date()
  const dateStr = now.toISOString().slice(0, 10)
  const timeStr = now.toISOString().slice(11, 19).replace(/:/g, '-')
  const filename = `projects_backup_${dateStr}_${timeStr}.json`
  const data = exportProjectsJSON(projects)

  return { filename, data }
}

/**
 * Download helper
 */
export const downloadFile = (filename: string, content: string, type: string = 'text/plain') => {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Read file as text
 */
export const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target?.result as string)
    reader.onerror = () => reject(new Error('Datei konnte nicht gelesen werden'))
    reader.readAsText(file)
  })
}

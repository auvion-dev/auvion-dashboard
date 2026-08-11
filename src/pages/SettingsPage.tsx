/**
 * Settings page component - Phase 2
 * Theme toggle, project statistics, export/import, backup/restore
 * All German UI labels, dark mode first, TailwindCSS
 */

import React, { useState, useRef } from 'react'
import { Project } from '../../shared/types'
import { useTheme } from '../context/ThemeContext'
import {
  exportProjectsJSON,
  exportProjectsCSV,
  downloadFile,
  readFileAsText,
  importProjectsJSON,
  importProjectsCSV,
  createBackup,
} from '../services/export'

interface SettingsPageProps {
  projects: Project[]
  onProjectsImported: (projects: Project[]) => Promise<void>
  onDataCleared: () => Promise<void>
  globalHourlyRate?: number
  onHourlyRateChange?: (rate: number) => void
}

const SettingsPage: React.FC<SettingsPageProps> = ({
  projects,
  onProjectsImported,
  onDataCleared,
  globalHourlyRate = 50,
  onHourlyRateChange,
}) => {
  const { isDark, toggleTheme } = useTheme()
  const [hourlyRate, setHourlyRate] = useState(globalHourlyRate)
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 4000)
  }

  // Calculate statistics
  const stats = {
    projectCount: projects.length,
    avgScore: projects.length > 0 ? (projects.reduce((sum, p) => sum + p.overallScore, 0) / projects.length).toFixed(1) : '0',
    totalRevenue: projects.length > 0 ? projects.reduce((sum, p) => sum + (p.metrics.umsatz || 0), 0) : 0,
  }

  // Handle theme toggle
  const handleToggleTheme = () => {
    toggleTheme()
    showMessage('success', isDark ? 'Wechselt zu hellem Design' : 'Wechselt zu dunklem Design')
  }

  // Handle hourly rate update
  const handleHourlyRateChange = (newRate: number) => {
    setHourlyRate(newRate)
    onHourlyRateChange?.(newRate)
  }

  // Export handlers
  const handleExportJSON = async () => {
    try {
      setIsLoading(true)
      const content = exportProjectsJSON(projects)
      const timestamp = new Date().toISOString().slice(0, 10)
      downloadFile(`auvion-projects-${timestamp}.json`, content, 'application/json')
      showMessage('success', `${projects.length} Projekte als JSON exportiert`)
    } catch (error) {
      showMessage('error', error instanceof Error ? error.message : 'Export fehlgeschlagen')
    } finally {
      setIsLoading(false)
    }
  }

  const handleExportCSV = async () => {
    try {
      setIsLoading(true)
      const content = exportProjectsCSV(projects)
      const timestamp = new Date().toISOString().slice(0, 10)
      downloadFile(`auvion-projects-${timestamp}.csv`, content, 'text/csv')
      showMessage('success', `${projects.length} Projekte als CSV exportiert`)
    } catch (error) {
      showMessage('error', error instanceof Error ? error.message : 'CSV-Export fehlgeschlagen')
    } finally {
      setIsLoading(false)
    }
  }

  // Import handlers
  const handleImportClick = (type: 'json' | 'csv') => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = type === 'json' ? '.json' : '.csv'
      fileInputRef.current.dataset.importType = type
      fileInputRef.current.click()
    }
  }

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setIsLoading(true)
      const importType = (e.target as HTMLInputElement).dataset.importType as 'json' | 'csv'
      const content = await readFileAsText(file)

      const imported = importType === 'json' ? importProjectsJSON(content) : importProjectsCSV(content)

      await onProjectsImported(imported)
      showMessage('success', `${imported.length} Projekte importiert`)
    } catch (error) {
      showMessage('error', error instanceof Error ? error.message : 'Import fehlgeschlagen')
    } finally {
      setIsLoading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  // Backup handlers
  const handleCreateBackup = async () => {
    try {
      setIsLoading(true)
      const { filename, data } = createBackup(projects)
      downloadFile(filename, data, 'application/json')
      showMessage('success', `Backup mit ${projects.length} Projekten erstellt`)
    } catch (error) {
      showMessage('error', error instanceof Error ? error.message : 'Backup fehlgeschlagen')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRestoreBackup = () => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = '.json'
      fileInputRef.current.dataset.importType = 'backup'
      fileInputRef.current.click()
    }
  }

  const handleBackupFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setIsLoading(true)
      const content = await readFileAsText(file)
      const backup = JSON.parse(content)

      if (!backup.projects || !Array.isArray(backup.projects)) {
        throw new Error('Ungültige Backup-Datei')
      }

      await onProjectsImported(backup.projects)
      showMessage('success', `${backup.projects.length} Projekte aus Backup wiederhergestellt`)
    } catch (error) {
      showMessage('error', error instanceof Error ? error.message : 'Backup-Wiederherstellung fehlgeschlagen')
    } finally {
      setIsLoading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  // Delete all data
  const handleDeleteAll = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }

    try {
      setIsLoading(true)
      await onDataCleared()
      setConfirmDelete(false)
      showMessage('success', 'Alle Daten gelöscht')
    } catch (error) {
      showMessage('error', error instanceof Error ? error.message : 'Löschen fehlgeschlagen')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Einstellungen</h1>
        <p className="text-slate-400">Verwalten Sie Design, Stundensatz und Datensicherungen</p>
      </div>

      {/* Message */}
      {message && (
        <div
          className={`p-4 rounded-lg border ${
            message.type === 'success'
              ? 'bg-green-900/20 border-green-500/30 text-green-300'
              : 'bg-red-900/20 border-red-500/30 text-red-300'
          }`}
        >
          {message.type === 'success' ? '✓' : '⚠️'} {message.text}
        </div>
      )}

      {/* Theme Section */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">🎨 Design</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-slate-300">Dunkles Design</p>
            <p className="text-xs text-slate-500">Aktuell: {isDark ? 'Dunkel' : 'Hell'}</p>
          </div>
          <button
            onClick={handleToggleTheme}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              isDark
                ? 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isDark ? '🌙' : '☀️'} Umschalten
          </button>
        </div>
      </div>

      {/* Statistics Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
          <p className="text-xs text-blue-300 uppercase font-semibold">Projekte</p>
          <p className="text-2xl font-bold text-blue-200 mt-1">{stats.projectCount}</p>
        </div>
        <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4">
          <p className="text-xs text-green-300 uppercase font-semibold">Ø Score</p>
          <p className="text-2xl font-bold text-green-200 mt-1">{stats.avgScore}</p>
        </div>
        <div className="bg-purple-900/20 border border-purple-500/30 rounded-lg p-4">
          <p className="text-xs text-purple-300 uppercase font-semibold">Gesamtumsatz</p>
          <p className="text-2xl font-bold text-purple-200 mt-1">€{stats.totalRevenue.toLocaleString('de-DE')}</p>
        </div>
      </div>

      {/* Hourly Rate Section */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">💰 Globaler Stundensatz</h2>
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="block text-sm text-slate-300 mb-2">Stundensatz (€/h)</label>
            <input
              type="number"
              value={hourlyRate}
              onChange={(e) => handleHourlyRateChange(parseFloat(e.target.value) || 0)}
              min="1"
              max="1000"
              className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <p className="text-sm text-slate-400">€ {hourlyRate}/h</p>
        </div>
      </div>

      {/* Export Section */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">📤 Exportieren</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            onClick={handleExportJSON}
            disabled={isLoading || projects.length === 0}
            className="px-4 py-2 bg-blue-600/20 border border-blue-500/30 hover:bg-blue-600/30 disabled:opacity-50 rounded-lg text-blue-300 font-medium transition-colors"
          >
            {isLoading ? '⏳' : '📄'} JSON exportieren
          </button>
          <button
            onClick={handleExportCSV}
            disabled={isLoading || projects.length === 0}
            className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 disabled:opacity-50 rounded-lg text-green-300 font-medium transition-colors"
          >
            {isLoading ? '⏳' : '📊'} CSV exportieren
          </button>
        </div>
      </div>

      {/* Import Section */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">📥 Importieren</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            onClick={() => handleImportClick('json')}
            disabled={isLoading}
            className="px-4 py-2 bg-indigo-600/20 border border-indigo-500/30 hover:bg-indigo-600/30 disabled:opacity-50 rounded-lg text-indigo-300 font-medium transition-colors"
          >
            {isLoading ? '⏳' : '📂'} JSON importieren
          </button>
          <button
            onClick={() => handleImportClick('csv')}
            disabled={isLoading}
            className="px-4 py-2 bg-indigo-600/20 border border-indigo-500/30 hover:bg-indigo-600/30 disabled:opacity-50 rounded-lg text-indigo-300 font-medium transition-colors"
          >
            {isLoading ? '⏳' : '📂'} CSV importieren
          </button>
        </div>
      </div>

      {/* Backup Section */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">💾 Backup & Restore</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            onClick={handleCreateBackup}
            disabled={isLoading || projects.length === 0}
            className="px-4 py-2 bg-purple-600/20 border border-purple-500/30 hover:bg-purple-600/30 disabled:opacity-50 rounded-lg text-purple-300 font-medium transition-colors"
          >
            {isLoading ? '⏳' : '🔐'} Backup erstellen
          </button>
          <button
            onClick={handleRestoreBackup}
            disabled={isLoading}
            className="px-4 py-2 bg-orange-600/20 border border-orange-500/30 hover:bg-orange-600/30 disabled:opacity-50 rounded-lg text-orange-300 font-medium transition-colors"
          >
            {isLoading ? '⏳' : '↩️'} Backup wiederherstellen
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-900/10 border border-red-500/20 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-red-300 mb-4">⚠️ Gefährliche Zone</h2>
        <button
          onClick={handleDeleteAll}
          disabled={isLoading}
          className={`w-full px-4 py-2 rounded-lg font-medium transition-colors ${
            confirmDelete
              ? 'bg-red-600 hover:bg-red-700 text-white'
              : 'bg-red-900/30 hover:bg-red-900/50 text-red-300 border border-red-500/30'
          } disabled:opacity-50`}
        >
          {isLoading ? '⏳' : '🗑️'} {confirmDelete ? 'Wirklich löschen?' : 'Alle Daten löschen'}
        </button>
        {confirmDelete && (
          <button
            onClick={() => setConfirmDelete(false)}
            className="w-full mt-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg font-medium"
          >
            Abbrechen
          </button>
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        onChange={(e) => {
          const importType = (e.target as HTMLInputElement).dataset.importType
          if (importType === 'backup') {
            handleBackupFileSelected(e)
          } else {
            handleFileSelected(e)
          }
        }}
        className="hidden"
      />
    </div>
  )
}

export default SettingsPage

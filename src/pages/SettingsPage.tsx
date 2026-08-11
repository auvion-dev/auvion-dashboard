/**
 * Settings page component
 * Handles theme toggle, export/import, backup/restore, and data management
 */

import React, { useState, useRef } from 'react';
import { Project } from '../../shared/types';
import { db } from '../services/db';

interface SettingsPageProps {
  projects: Project[];
  onProjectsImported: (projects: Project[]) => Promise<void>;
  onDataCleared: () => Promise<void>;
}

interface BackupData {
  version: string;
  timestamp: string;
  projects: Project[];
}

const SettingsPage: React.FC<SettingsPageProps> = ({
  projects,
  onProjectsImported,
  onDataCleared,
}) => {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [clearConfirm, setClearConfirm] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  // Export as JSON
  const handleExportJSON = async () => {
    try {
      setIsExporting(true);
      const dataStr = JSON.stringify(projects, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `auvion-projects-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showMessage('success', 'Projekte als JSON exportiert');
    } catch (error) {
      showMessage('error', 'Fehler beim Export: ' + (error instanceof Error ? error.message : 'Unbekannter Fehler'));
    } finally {
      setIsExporting(false);
    }
  };

  // Export as CSV
  const handleExportCSV = async () => {
    try {
      setIsExporting(true);
      const headers = [
        'Name',
        'Beschreibung',
        'Status',
        'Score',
        'Tier',
        'Umsatz',
        'Aufwand',
        'Automatisierung',
        'Skalierbarkeit',
        'ROI',
      ];

      const rows = projects.map(p => [
        `"${p.name.replace(/"/g, '""')}"`,
        `"${p.description.replace(/"/g, '""')}"`,
        p.status,
        p.overallScore.toFixed(1),
        p.tier,
        p.metrics.umsatz.toFixed(2),
        p.metrics.aufwand.toFixed(1),
        p.metrics.automatisierung.toFixed(1),
        p.metrics.skalierbarkeit.toFixed(1),
        p.metrics.roi.toFixed(1),
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(',')),
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `auvion-projects-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showMessage('success', 'Projekte als CSV exportiert');
    } catch (error) {
      showMessage('error', 'Fehler beim CSV-Export: ' + (error instanceof Error ? error.message : 'Unbekannter Fehler'));
    } finally {
      setIsExporting(false);
    }
  };

  // Create backup
  const handleBackup = async () => {
    try {
      setIsBackingUp(true);
      const backup: BackupData = {
        version: '1.0',
        timestamp: new Date().toISOString(),
        projects,
      };

      const dataStr = JSON.stringify(backup, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `auvion-backup-${new Date().toISOString().split('T')[0]}.backup.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showMessage('success', `Backup erstellt (${projects.length} Projekte)`);
    } catch (error) {
      showMessage('error', 'Fehler beim Backup: ' + (error instanceof Error ? error.message : 'Unbekannter Fehler'));
    } finally {
      setIsBackingUp(false);
    }
  };

  // Restore backup
  const handleRestoreClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsRestoring(true);
      const text = await file.text();
      const backup: BackupData = JSON.parse(text);

      if (!backup.projects || !Array.isArray(backup.projects)) {
        throw new Error('Ungültige Backup-Datei');
      }

      // Validate project structure
      backup.projects.forEach(p => {
        if (!p.id || !p.name || !p.metrics) {
          throw new Error('Beschädigte Projektdaten in Backup');
        }
      });

      await onProjectsImported(backup.projects);
      showMessage('success', `${backup.projects.length} Projekte aus Backup wiederhergestellt`);
    } catch (error) {
      showMessage('error', 'Fehler beim Wiederherstellen: ' + (error instanceof Error ? error.message : 'Unbekannter Fehler'));
    } finally {
      setIsRestoring(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Import JSON
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsImporting(true);
      const text = await file.text();
      const importedProjects = JSON.parse(text);

      if (!Array.isArray(importedProjects)) {
        throw new Error('Datei muss ein Array von Projekten sein');
      }

      // Validate and fix project structure
      const validProjects = importedProjects.filter(p => {
        if (!p.id || !p.name || !p.metrics) {
          console.warn('Ungültiges Projekt übersprungen:', p);
          return false;
        }
        return true;
      });

      if (validProjects.length === 0) {
        throw new Error('Keine gültigen Projekte in der Datei gefunden');
      }

      await onProjectsImported(validProjects);
      showMessage('success', `${validProjects.length} Projekte importiert`);
    } catch (error) {
      showMessage('error', 'Fehler beim Import: ' + (error instanceof Error ? error.message : 'Unbekannter Fehler'));
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Clear all data
  const handleClearData = async () => {
    if (!clearConfirm) {
      setClearConfirm(true);
      return;
    }

    try {
      setIsClearing(true);
      await onDataCleared();
      setClearConfirm(false);
      showMessage('success', 'Alle Daten wurden gelöscht');
    } catch (error) {
      showMessage('error', 'Fehler beim Löschen: ' + (error instanceof Error ? error.message : 'Unbekannter Fehler'));
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Einstellungen</h1>
        <p className="text-slate-400">Verwalten Sie Thema, Backups und Datenexporte</p>
      </div>

      {/* Messages */}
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

      {/* Theme Settings */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">🎨 Erscheinungsbild</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">
              Design-Modus
            </label>
            <div className="flex gap-4">
              {[
                { value: 'dark', label: '🌙 Dunkel', desc: 'Dunkles Design (Standard)' },
                { value: 'light', label: '☀️ Hell', desc: 'Helles Design' },
              ].map(({ value, label, desc }) => (
                <button
                  key={value}
                  onClick={() => setTheme(value as 'dark' | 'light')}
                  className={`flex-1 p-4 rounded-lg border-2 transition-all text-left ${
                    theme === value
                      ? 'border-blue-500/50 bg-blue-900/20'
                      : 'border-slate-600/50 hover:border-slate-500/50'
                  }`}
                >
                  <div className="font-medium text-white">{label}</div>
                  <div className="text-xs text-slate-400 mt-1">{desc}</div>
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-500 pt-2">
            💡 Design-Änderungen werden sofort angewendet
          </p>
        </div>
      </div>

      {/* Export Settings */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">📤 Daten exportieren</h2>

        <div className="space-y-4">
          <p className="text-sm text-slate-400">
            Exportieren Sie Ihre Projekte in verschiedene Formate:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={handleExportJSON}
              disabled={isExporting || projects.length === 0}
              className="p-4 bg-gradient-to-br from-blue-900/30 to-blue-900/20 border border-blue-500/30 hover:border-blue-500/50 disabled:opacity-50 rounded-lg transition-colors text-left"
            >
              <div className="font-semibold text-blue-300 mb-1">
                {isExporting ? '⏳ Wird exportiert...' : '📄 JSON exportieren'}
              </div>
              <div className="text-xs text-slate-400">
                Strukturiert, für Datenverarbeitung
              </div>
            </button>

            <button
              onClick={handleExportCSV}
              disabled={isExporting || projects.length === 0}
              className="p-4 bg-gradient-to-br from-green-900/30 to-green-900/20 border border-green-500/30 hover:border-green-500/50 disabled:opacity-50 rounded-lg transition-colors text-left"
            >
              <div className="font-semibold text-green-300 mb-1">
                {isExporting ? '⏳ Wird exportiert...' : '📊 CSV exportieren'}
              </div>
              <div className="text-xs text-slate-400">
                Für Excel / Tabellenkalkulationen
              </div>
            </button>
          </div>

          <p className="text-xs text-slate-500">
            {projects.length} Projekte verfügbar zum Export
          </p>
        </div>
      </div>

      {/* Backup Settings */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">💾 Backup & Restore</h2>

        <div className="space-y-4">
          <p className="text-sm text-slate-400">
            Erstellen Sie Backups oder stellen Sie vorherige Versionen wieder her:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={handleBackup}
              disabled={isBackingUp || projects.length === 0}
              className="p-4 bg-gradient-to-br from-purple-900/30 to-purple-900/20 border border-purple-500/30 hover:border-purple-500/50 disabled:opacity-50 rounded-lg transition-colors text-left"
            >
              <div className="font-semibold text-purple-300 mb-1">
                {isBackingUp ? '⏳ Wird gesichert...' : '🔐 Backup erstellen'}
              </div>
              <div className="text-xs text-slate-400">
                Vollständige Sicherung mit Zeitstempel
              </div>
            </button>

            <button
              onClick={handleRestoreClick}
              disabled={isRestoring}
              className="p-4 bg-gradient-to-br from-orange-900/30 to-orange-900/20 border border-orange-500/30 hover:border-orange-500/50 disabled:opacity-50 rounded-lg transition-colors text-left"
            >
              <div className="font-semibold text-orange-300 mb-1">
                {isRestoring ? '⏳ Wird wiederhergestellt...' : '↩️ Aus Backup wiederherstellen'}
              </div>
              <div className="text-xs text-slate-400">
                Backup-Datei auswählen
              </div>
            </button>
          </div>

          <p className="text-xs text-slate-500">
            Backups enthalten Zeitstempel und können vollständig wiederhergestellt werden
          </p>
        </div>
      </div>

      {/* Import Settings */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">📥 Daten importieren</h2>

        <div className="space-y-4">
          <p className="text-sm text-slate-400">
            Importieren Sie Projekte aus anderen Quellen:
          </p>

          <button
            onClick={handleImportClick}
            disabled={isImporting}
            className="w-full p-4 bg-gradient-to-br from-indigo-900/30 to-indigo-900/20 border-2 border-dashed border-indigo-500/30 hover:border-indigo-500/50 disabled:opacity-50 rounded-lg transition-colors text-center"
          >
            <div className="font-semibold text-indigo-300 mb-1">
              {isImporting ? '⏳ Wird importiert...' : '📂 Datei auswählen'}
            </div>
            <div className="text-xs text-slate-400">
              JSON-Datei mit Projekten hochladen
            </div>
          </button>

          <p className="text-xs text-slate-500">
            Unterstützt JSON-Dateien von Exporten oder anderen Auvion-Instanzen
          </p>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-900/10 border border-red-500/20 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-red-300 mb-4">⚠️ Gefährliche Zonen</h2>

        <div className="space-y-4">
          <div className="p-4 bg-red-900/20 border border-red-500/30 rounded-lg">
            <p className="text-sm text-slate-300 mb-4">
              Löschen Sie ALLE Projekte und Einstellungen. Diese Aktion kann nicht rückgängig gemacht werden.
            </p>

            <button
              onClick={handleClearData}
              disabled={isClearing}
              className={`w-full p-3 rounded-lg font-medium transition-colors ${
                clearConfirm
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-red-900/30 hover:bg-red-900/50 text-red-300 border border-red-500/30'
              } disabled:opacity-50`}
            >
              {isClearing
                ? '⏳ Wird gelöscht...'
                : clearConfirm
                ? '🗑️ Sind Sie sicher? Klicken Sie erneut zum Bestätigen'
                : '🗑️ Alle Daten löschen'}
            </button>

            {clearConfirm && (
              <button
                onClick={() => setClearConfirm(false)}
                className="w-full mt-2 p-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-sm"
              >
                Abbrechen
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={(e) => {
          if (e.target.files?.[0]?.name.includes('.backup.json')) {
            handleFileSelected(e);
          } else {
            handleImportFileSelected(e);
          }
        }}
        className="hidden"
      />
    </div>
  );
};

export default SettingsPage;

/**
 * Benchmark page component - Phase 2
 * Multi-project comparison with metrics table and winner highlighting
 * All German UI labels, dark mode first, TailwindCSS
 */

import React, { useState, useMemo } from 'react'
import { Project } from '../../shared/types'

interface BenchmarkPageProps {
  projects: Project[]
}

const METRICS = [
  { key: 'automatisierung', label: 'Automatisierung (%)', unit: '%' },
  { key: 'aufwand', label: 'Aufwand (h)', unit: 'h' },
  { key: 'umsatz', label: 'Umsatz (€)', unit: '€' },
  { key: 'skalierbarkeit', label: 'Skalierbarkeit (1-10)', unit: '' },
  { key: 'konkurrenz', label: 'Konkurrenz (1-10)', unit: '' },
  { key: 'entwicklungspotential', label: 'Dev-Potential (1-10)', unit: '' },
  { key: 'zukunftsfahigkeit', label: 'Zukunftsfähigkeit (1-10)', unit: '' },
  { key: 'roi', label: 'ROI (%)', unit: '%' },
] as const

const BenchmarkPage: React.FC<BenchmarkPageProps> = ({ projects }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    projects.slice(0, 3).map((p) => p.id)
  )

  const selectedProjects = useMemo(
    () => projects.filter((p) => selectedIds.includes(p.id)),
    [projects, selectedIds]
  )

  const toggleProject = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((pid) => pid !== id)
      }
      // Max 5 projects
      if (prev.length >= 5) {
        return [prev[0], ...prev.slice(1).slice(-3), id]
      }
      return [...prev, id]
    })
  }

  // Find winners for each metric
  const getMetricValue = (project: Project, metricKey: string): number => {
    const m = project.metrics as Record<string, any>
    return m[metricKey] || 0
  }

  const getWinner = (metricKey: string): string | null => {
    if (selectedProjects.length === 0) return null

    let winner: { id: string; value: number } | null = null
    const isLowerBetter = metricKey === 'aufwand' // Lower effort is better

    selectedProjects.forEach((p) => {
      const value = getMetricValue(p, metricKey)
      if (!winner) {
        winner = { id: p.id, value }
      } else if (isLowerBetter) {
        if (value < winner.value) {
          winner = { id: p.id, value }
        }
      } else {
        if (value > winner.value) {
          winner = { id: p.id, value }
        }
      }
    })

    return winner?.id || null
  }

  // Calculate stats
  const stats = useMemo(() => {
    if (selectedProjects.length === 0) return {}

    const result: Record<string, { min: number; max: number; avg: number }> = {}

    METRICS.forEach(({ key }) => {
      const values = selectedProjects.map((p) => getMetricValue(p, key))
      result[key] = {
        min: Math.min(...values),
        max: Math.max(...values),
        avg: values.reduce((a, b) => a + b, 0) / values.length,
      }
    })

    return result
  }, [selectedProjects])

  // Recommendation based on scores
  const recommendation = useMemo(() => {
    if (selectedProjects.length < 2) return null

    const avgScore = selectedProjects.reduce((sum, p) => sum + p.overallScore, 0) / selectedProjects.length

    if (avgScore >= 80) {
      return '✓ Exzellente Projektgruppe mit hohem Potenzial'
    } else if (avgScore >= 60) {
      return '→ Solid performing projects mit Optimierungschancen'
    } else if (avgScore >= 40) {
      return '⚠ Projekte benötigen Fokus und Verbesserungen'
    } else {
      return '✗ Kritische Überprüfung empfohlen'
    }
  }, [selectedProjects])

  const canCompare = selectedIds.length >= 2 && selectedIds.length <= 5

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Benchmarking</h1>
        <p className="text-slate-400">Vergleichen Sie Ihre Projekte anhand aller 8 Metriken</p>
      </div>

      {/* Project Selection */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Projekte auswählen (2-5)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {projects.map((project) => (
            <button
              key={project.id}
              onClick={() => toggleProject(project.id)}
              className={`p-3 rounded-lg border-2 transition-all text-left ${
                selectedIds.includes(project.id)
                  ? 'border-cyan-400 bg-cyan-500/10 text-cyan-300'
                  : 'border-slate-600/50 bg-slate-700/30 text-slate-400 hover:border-slate-500/50'
              }`}
            >
              <div className="font-medium">{project.name}</div>
              <div className="text-xs text-slate-500">Score: {project.overallScore.toFixed(0)}</div>
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500 mt-3">
          {selectedIds.length} von {Math.min(5, projects.length)} ausgewählt
        </p>
      </div>

      {/* Comparison Button & Recommendation */}
      {selectedIds.length > 0 && (
        <div className="space-y-4">
          {/* Comparison Status */}
          {!canCompare && selectedIds.length < 2 && (
            <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4 text-yellow-300">
              <p className="text-sm">Wählen Sie mindestens 2 Projekte zum Vergleichen</p>
            </div>
          )}

          {/* Recommendation */}
          {canCompare && recommendation && (
            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 text-blue-300">
              <p className="text-sm font-semibold">💡 Empfehlung: {recommendation}</p>
            </div>
          )}
        </div>
      )}

      {/* Comparison Table */}
      {canCompare && (
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6 overflow-x-auto">
          <h2 className="text-lg font-semibold text-white mb-4">Metriken-Vergleich</h2>

          <table className="w-full text-sm">
            <thead className="border-b border-slate-700/50">
              <tr>
                <th className="text-left py-3 px-4 text-slate-300 font-semibold">Metrik</th>
                {selectedProjects.map((p) => (
                  <th key={p.id} className="text-right py-3 px-4 text-slate-300 font-semibold">
                    {p.name}
                  </th>
                ))}
                <th className="text-right py-3 px-4 text-slate-300 font-semibold">Min/Max/Ø</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {METRICS.map(({ key, label, unit }) => {
                const winner = getWinner(key)
                const stat = stats[key]

                return (
                  <tr key={key} className="hover:bg-slate-700/20 transition-colors">
                    <td className="py-3 px-4 text-slate-300 font-medium">{label}</td>

                    {selectedProjects.map((p) => {
                      const value = getMetricValue(p, key)
                      const isWinner = p.id === winner
                      const formatted = value.toFixed(key === 'aufwand' || key === 'automatisierung' || key === 'roi' ? 0 : 1)

                      return (
                        <td
                          key={p.id}
                          className={`text-right py-3 px-4 font-semibold transition-colors ${
                            isWinner
                              ? 'bg-green-900/30 border-l-2 border-green-500 text-green-300'
                              : 'text-slate-200'
                          }`}
                        >
                          {isWinner && '★ '}
                          {formatted}
                          {unit}
                        </td>
                      )
                    })}

                    {stat && (
                      <td className="text-right py-3 px-4 text-slate-500 text-xs">
                        <div>{stat.min.toFixed(0)}</div>
                        <div>{stat.max.toFixed(0)}</div>
                        <div className="font-medium text-slate-400">{stat.avg.toFixed(1)}</div>
                      </td>
                    )}
                  </tr>
                )
              })}

              {/* Overall Score Row */}
              <tr className="bg-slate-700/20">
                <td className="py-3 px-4 text-slate-200 font-bold">Gesamtbewertung</td>
                {selectedProjects.map((p) => (
                  <td
                    key={p.id}
                    className={`text-right py-3 px-4 font-bold ${
                      p.id === selectedProjects.reduce((max, curr) => (curr.overallScore > max.overallScore ? curr : max)).id
                        ? 'text-green-300 bg-green-900/30'
                        : 'text-white'
                    }`}
                  >
                    {p.overallScore.toFixed(1)}
                  </td>
                ))}
                <td className="text-right py-3 px-4 text-slate-400 font-bold">
                  {(selectedProjects.reduce((sum, p) => sum + p.overallScore, 0) / selectedProjects.length).toFixed(1)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Empty State */}
      {selectedIds.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          <p className="text-lg">Wählen Sie 2-5 Projekte zum Vergleichen</p>
        </div>
      )}
    </div>
  )
}

export default BenchmarkPage

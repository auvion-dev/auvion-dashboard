/**
 * Benchmarking page component
 * Compares projects with radar chart and diverging bar charts
 */

import React, { useMemo, useState } from 'react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
} from 'recharts';
import { Project } from '../../shared/types';

interface BenchmarkPageProps {
  projects: Project[];
}

interface RadarData {
  metric: string;
  [key: string]: number | string;
}

interface DivergingData {
  name: string;
  project: number;
  portfolio: number;
  delta: number;
}

const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const BenchmarkPage: React.FC<BenchmarkPageProps> = ({ projects }) => {
  const [selectedProjects, setSelectedProjects] = useState<string[]>(
    projects.slice(0, 3).map(p => p.id)
  );

  const radarData: RadarData[] = useMemo(() => {
    const metrics = ['Automatisierung', 'Aufwand', 'Umsatz', 'Skalierbarkeit', 'ROI'];
    
    return metrics.map(metric => {
      const dataPoint: RadarData = { metric };
      
      selectedProjects.forEach((projectId, idx) => {
        const project = projects.find(p => p.id === projectId);
        if (project) {
          // Normalize all values to 0-100 scale
          let value = 0;
          switch (metric) {
            case 'Automatisierung':
              value = project.metrics.automatisierung;
              break;
            case 'Aufwand':
              value = Math.min((project.metrics.aufwand / 100) * 100, 100);
              break;
            case 'Umsatz':
              value = Math.min((project.metrics.umsatz / 10000) * 100, 100);
              break;
            case 'Skalierbarkeit':
              value = (project.metrics.skalierbarkeit / 10) * 100;
              break;
            case 'ROI':
              value = project.metrics.roi;
              break;
          }
          dataPoint[project.name] = Math.round(value);
        }
      });
      
      return dataPoint;
    });
  }, [projects, selectedProjects]);

  const portfolioAverage = useMemo(() => {
    if (projects.length === 0) return null;

    const metrics = ['Automatisierung', 'Aufwand', 'Umsatz', 'Skalierbarkeit', 'ROI'];
    
    return metrics.map(metric => {
      let sum = 0;
      let count = 0;

      projects.forEach(project => {
        let value = 0;
        switch (metric) {
          case 'Automatisierung':
            value = project.metrics.automatisierung;
            break;
          case 'Aufwand':
            value = Math.min((project.metrics.aufwand / 100) * 100, 100);
            break;
          case 'Umsatz':
            value = Math.min((project.metrics.umsatz / 10000) * 100, 100);
            break;
          case 'Skalierbarkeit':
            value = (project.metrics.skalierbarkeit / 10) * 100;
            break;
          case 'ROI':
            value = project.metrics.roi;
            break;
        }
        sum += value;
        count++;
      });

      return {
        metric,
        average: Math.round(sum / count),
      };
    });
  }, [projects]);

  const handleProjectToggle = (projectId: string) => {
    setSelectedProjects(prev =>
      prev.includes(projectId)
        ? prev.filter(id => id !== projectId)
        : [...prev, projectId]
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Benchmarking & Vergleich</h1>
        <p className="text-slate-400">Vergleichen Sie Ihre Projekte visuell mit dem Portfolio-Durchschnitt</p>
      </div>

      {/* Project Selection */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Projekte vergleichen</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {projects.map((project, idx) => (
            <button
              key={project.id}
              onClick={() => handleProjectToggle(project.id)}
              className={`p-3 rounded-lg border-2 transition-all text-left ${
                selectedProjects.includes(project.id)
                  ? 'border-blue-500/50 bg-blue-900/20 text-blue-300'
                  : 'border-slate-600/50 bg-slate-700/30 text-slate-400 hover:border-slate-500/50'
              }`}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: colors[idx % colors.length] }}
                />
                <span className="text-sm font-medium truncate">{project.name}</span>
              </div>
              <span className="text-xs text-slate-500 mt-1">
                Score: {project.overallScore.toFixed(0)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {selectedProjects.length > 0 && (
        <>
          {/* Radar Chart */}
          <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Radar-Vergleich</h2>
            <div className="w-full h-96">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#475569" />
                  <PolarAngleAxis
                    dataKey="metric"
                    stroke="#94a3b8"
                    style={{ fontSize: '12px' }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 100]}
                    stroke="#64748b"
                    style={{ fontSize: '12px' }}
                  />
                  {selectedProjects.map((projectId, idx) => {
                    const project = projects.find(p => p.id === projectId);
                    return (
                      <Radar
                        key={projectId}
                        name={project?.name}
                        dataKey={project?.name}
                        stroke={colors[idx % colors.length]}
                        fill={colors[idx % colors.length]}
                        fillOpacity={0.25}
                      />
                    );
                  })}
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: '#e2e8f0' }}
                  />
                  <Legend wrapperStyle={{ color: '#cbd5e1' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Portfolio Baseline Comparison */}
          {portfolioAverage && (
            <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-white mb-4">
                Vergleich mit Portfolio-Durchschnitt
              </h2>
              
              {selectedProjects.map((projectId, projIdx) => {
                const project = projects.find(p => p.id === projectId);
                if (!project) return null;

                const divergingData: DivergingData[] = portfolioAverage.map(({ metric, average }) => {
                  let projectValue = 0;
                  switch (metric) {
                    case 'Automatisierung':
                      projectValue = project.metrics.automatisierung;
                      break;
                    case 'Aufwand':
                      projectValue = Math.min((project.metrics.aufwand / 100) * 100, 100);
                      break;
                    case 'Umsatz':
                      projectValue = Math.min((project.metrics.umsatz / 10000) * 100, 100);
                      break;
                    case 'Skalierbarkeit':
                      projectValue = (project.metrics.skalierbarkeit / 10) * 100;
                      break;
                    case 'ROI':
                      projectValue = project.metrics.roi;
                      break;
                  }
                  
                  return {
                    name: metric,
                    project: projectValue,
                    portfolio: average,
                    delta: projectValue - average,
                  };
                });

                return (
                  <div key={projectId} className="mb-8 last:mb-0">
                    <h3 className="text-white font-medium mb-4 flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: colors[projIdx % colors.length] }}
                      />
                      {project.name}
                    </h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={divergingData}
                          layout="vertical"
                          margin={{ left: 120, right: 20 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                          <XAxis type="number" stroke="#94a3b8" domain={[-50, 50]} />
                          <YAxis type="category" dataKey="name" stroke="#94a3b8" width={110} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#1e293b',
                              border: '1px solid #475569',
                              borderRadius: '8px',
                            }}
                            labelStyle={{ color: '#e2e8f0' }}
                          />
                          <Bar dataKey="delta" fill={colors[projIdx % colors.length]}>
                            {divergingData.map((entry, idx) => (
                              <Cell
                                key={idx}
                                fill={entry.delta >= 0 ? '#10b981' : '#ef4444'}
                                opacity={0.7}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Statistics Table */}
          <div className="bg-slate-800/60 border border-slate-700/50 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Statistik</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-slate-400 font-semibold border-b border-slate-700/50">
                  <tr>
                    <th className="text-left py-2 px-4">Metrik</th>
                    {selectedProjects.map(projectId => {
                      const project = projects.find(p => p.id === projectId);
                      return (
                        <th key={projectId} className="text-right py-2 px-4">
                          {project?.name}
                        </th>
                      );
                    })}
                    <th className="text-right py-2 px-4">Durchschnitt</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolioAverage?.map(({ metric, average }, idx) => (
                    <tr
                      key={idx}
                      className="border-t border-slate-700/30 hover:bg-slate-700/20 transition-colors"
                    >
                      <td className="py-3 px-4 text-slate-300 font-medium">{metric}</td>
                      {selectedProjects.map(projectId => {
                        const project = projects.find(p => p.id === projectId);
                        let value = 0;
                        switch (metric) {
                          case 'Automatisierung':
                            value = project?.metrics.automatisierung || 0;
                            break;
                          case 'Aufwand':
                            value = Math.min((project?.metrics.aufwand || 0) / 100 * 100, 100);
                            break;
                          case 'Umsatz':
                            value = Math.min((project?.metrics.umsatz || 0) / 10000 * 100, 100);
                            break;
                          case 'Skalierbarkeit':
                            value = (project?.metrics.skalierbarkeit || 0) / 10 * 100;
                            break;
                          case 'ROI':
                            value = project?.metrics.roi || 0;
                            break;
                        }
                        
                        const delta = value - average;
                        const isPositive = delta >= 0;
                        
                        return (
                          <td
                            key={projectId}
                            className={`text-right py-3 px-4 font-semibold ${
                              isPositive ? 'text-green-300' : 'text-red-300'
                            }`}
                          >
                            {value.toFixed(0)} {isPositive ? '+' : ''}{delta.toFixed(0)}
                          </td>
                        );
                      })}
                      <td className="text-right py-3 px-4 text-slate-400 font-medium">
                        {average}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {selectedProjects.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-400">Wählen Sie Projekte zum Vergleichen aus</p>
        </div>
      )}
    </div>
  );
};

export default BenchmarkPage;

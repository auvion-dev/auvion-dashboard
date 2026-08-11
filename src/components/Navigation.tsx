/**
 * Navigation component - Tab-based navigation for main pages
 * Displays: Dashboard | Benchmarking | Settings
 */

import React from 'react'

export type PageType = 'dashboard' | 'benchmarking' | 'settings'

interface NavigationProps {
  currentPage: PageType
  onPageChange: (page: PageType) => void
}

const Navigation: React.FC<NavigationProps> = ({ currentPage, onPageChange }) => {
  const pages: Array<{ id: PageType; label: string; icon: string }> = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'benchmarking', label: 'Benchmarking', icon: '📈' },
    { id: 'settings', label: 'Einstellungen', icon: '⚙️' },
  ]

  return (
    <nav className="flex gap-1 bg-slate-800/30 rounded-lg p-1 w-fit">
      {pages.map(({ id, label, icon }) => (
        <button
          key={id}
          onClick={() => onPageChange(id)}
          className={`px-4 py-2 rounded-md transition-all font-medium text-sm flex items-center gap-2 ${
            currentPage === id
              ? 'bg-cyan-500/20 text-cyan-300 border-b-2 border-cyan-400 font-bold'
              : 'text-slate-400 hover:text-slate-300 hover:bg-slate-700/30'
          }`}
        >
          <span>{icon}</span>
          {label}
        </button>
      ))}
    </nav>
  )
}

export default Navigation

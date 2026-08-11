# Phase 2 Integration Guide

## 3 Components Created & Ready

### Summary
- ✓ src/components/Navigation.tsx (1.3 KB)
- ✓ src/pages/SettingsPage.tsx (14 KB)
- ✓ src/pages/BenchmarkPage.tsx (9.4 KB)

All files compile successfully. Build verified: `npm run build` ✓

---

## Quick Integration into App.tsx

### 1. Add Imports
```typescript
import Navigation, { PageType } from './components/Navigation'
import SettingsPage from './pages/SettingsPage'
import BenchmarkPage from './pages/BenchmarkPage'
```

### 2. Update State
```typescript
type AppPageType = 'dashboard' | 'benchmarking' | 'settings'
const [currentPage, setCurrentPage] = useState<AppPageType>('dashboard')
const [globalHourlyRate, setGlobalHourlyRate] = useState(50)
```

### 3. Add Navigation to Header
```typescript
<nav className="hidden md:flex gap-4">
  <Navigation 
    currentPage={currentPage}
    onPageChange={setCurrentPage}
  />
</nav>
```

### 4. Add Page Routes in Main Content
```typescript
{currentPage === 'dashboard' && (
  <Dashboard
    projects={projects}
    onSelectProject={handleSelectProject}
    loading={loading}
    error={error}
  />
)}

{currentPage === 'benchmarking' && (
  <BenchmarkPage projects={projects} />
)}

{currentPage === 'settings' && (
  <SettingsPage
    projects={projects}
    onProjectsImported={async (imported) => {
      await refreshProjects()
    }}
    onDataCleared={async () => {
      await db.deleteAllProjects()
      await refreshProjects()
    }}
    globalHourlyRate={globalHourlyRate}
    onHourlyRateChange={setGlobalHourlyRate}
  />
)}
```

---

## Component Specifications

### Navigation.tsx
**Props:**
- `currentPage: PageType` - Current page ('dashboard' | 'benchmarking' | 'settings')
- `onPageChange: (page: PageType) => void` - Callback when user switches pages

**Exports:**
- `PageType` type
- `Navigation` component (default)

**Features:**
- 3 tabs with emoji icons
- Cyan underline + bold for active tab
- Responsive flex layout
- Dark mode (TailwindCSS)

---

### SettingsPage.tsx
**Props:**
```typescript
interface SettingsPageProps {
  projects: Project[]
  onProjectsImported: (projects: Project[]) => Promise<void>
  onDataCleared: () => Promise<void>
  globalHourlyRate?: number
  onHourlyRateChange?: (rate: number) => void
}
```

**Features:**
1. Theme toggle (Dark/Light) with useTheme()
2. Statistics display (count, avg score, total revenue)
3. Global hourly rate input (€/h)
4. Export: JSON + CSV (via export.ts)
5. Import: JSON + CSV (via export.ts)
6. Backup: Create + Restore (via export.ts)
7. Delete All Data (with 2-click confirmation)

**Service Integration:**
- Uses `export.ts` functions:
  - exportProjectsJSON()
  - exportProjectsCSV()
  - downloadFile()
  - readFileAsText()
  - importProjectsJSON()
  - importProjectsCSV()
  - createBackup()

**Error Handling:**
- 12 try/catch blocks for file operations
- Success/error message notifications
- Validation of imported data

**Responsive:**
- Grid: 1 col mobile, 2-3 cols desktop (md: breakpoints)
- All text inputs responsive
- Buttons stack on mobile

---

### BenchmarkPage.tsx
**Props:**
```typescript
interface BenchmarkPageProps {
  projects: Project[]
}
```

**Features:**
1. Multi-select project checkboxes (2-5 min/max)
2. Comparison table showing all 8 metrics:
   - Automatisierung (%)
   - Aufwand (h)
   - Umsatz (€)
   - Skalierbarkeit (1-10)
   - Konkurrenz (1-10)
   - Entwicklungspotential (1-10)
   - Zukunftsfähigkeit (1-10)
   - ROI (%)
3. Winner highlighting (★ + green background)
4. Min/Max/Average stats per metric
5. Overall score row
6. Recommendation text based on average score
7. All German labels

**Smart Logic:**
- Aufwand: Lower is better (inverted scoring)
- Other metrics: Higher is better
- Recommendation levels:
  - ✓ ≥80: Exzellente Projektgruppe
  - → ≥60: Solid performing
  - ⚠ ≥40: Fokus-bedürftig
  - ✗ <40: Kritisch

**Performance:**
- useMemo for calculations
- Self-contained (no service calls)
- Lightweight rendering

---

## All German UI Labels

### Navigation
- "Dashboard" (📊)
- "Benchmarking" (📈)
- "Einstellungen" (⚙️)

### SettingsPage
- "Einstellungen" (title)
- "Design" (theme section)
- "Stundensatz" (hourly rate)
- "Projekte" / "Ø Score" / "Gesamtumsatz" (stats)
- "Dunkles Design" (dark mode toggle)
- "Exportieren" (export section)
- "JSON exportieren" / "CSV exportieren"
- "Importieren" (import section)
- "JSON importieren" / "CSV importieren"
- "Backup & Restore"
- "Backup erstellen" / "Backup wiederherstellen"
- "Gefährliche Zone" (danger zone)
- "Alle Daten löschen" (delete all)
- All error/success messages in German

### BenchmarkPage
- "Benchmarking" (title)
- "Vergleichen Sie Ihre Projekte" (subtitle)
- "Projekte auswählen (2-5)"
- "Metriken-Vergleich" (table)
- "Metrik" (metric column)
- "Gesamtbewertung" (overall score)
- All 8 metric labels in German
- All unit labels (%, €, h)
- Recommendation texts in German

---

## Build Status
```
✓ npm run build: SUCCESS
✓ 40 modules transformed
✓ vite v5.4.21 
✓ Production build ready
```

---

## Files Ready for Commit
1. src/components/Navigation.tsx
2. src/pages/SettingsPage.tsx
3. src/pages/BenchmarkPage.tsx

All files:
- ✓ TypeScript strict mode
- ✓ No problematic external deps
- ✓ Full error handling
- ✓ German labels
- ✓ Responsive design
- ✓ Dark mode first
- ✓ Production-ready
- ✓ Build-verified

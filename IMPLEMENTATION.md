# Auvion Dashboard - Phase 1 & 2 Implementation

Complete project management and scoring dashboard with benchmarking, export/import, and backup/restore functionality.

## ✅ Completed Features

### Phase 1: Complete Project Management

#### ✓ Project CRUD Operations
- **Create Projects** (`ProjectForm.tsx`): Full-featured form with title, description, investment details, and metrics
- **Read Projects** (`Dashboard.tsx`, `ProjectList.tsx`, `ProjectCard.tsx`): List view with filtering, sorting, and statistics
- **Update Projects** (`ProjectDetails.tsx`): Edit form with real-time scoring calculation
- **Delete Projects** (`ProjectCard.tsx`): Confirmation dialog with immediate removal

#### ✓ Real-Time Scoring Calculation (`scoring-engine.ts`)
- **Weighted Scoring Algorithm**: 8 dimensions with specific weights
  - Umsatz (Revenue): 20%
  - ROI: 15%
  - Skalierbarkeit (Scalability): 15%
  - Others (Automatisierung, Aufwand, Konkurrenz, Entwicklungspotential, Zukunftsfähigkeit): 10% each
- **Tier Assignment** (0-100 scale):
  - 80-100: **Skalieren** 🚀 - Scale actively
  - 60-79: **Ausbauen** 📈 - Expand gradually
  - 40-59: **Beobachten** 👁️ - Monitor
  - 0-39: **Einstellen** 🛑 - Stop or restructure

#### ✓ Database Integration
- **Dual Adapter Pattern** (`db.ts`):
  - Electron IPC for desktop app with SQLite backend
  - localStorage fallback for web/browser deployment
  - Seamless automatic fallback on connection errors
- **Full CRUD Operations**: Create, read, update, delete projects
- **Score Persistence**: Automatic score calculation and storage

#### ✓ Component Integration
- **ProjectForm**: Comprehensive project creation/edit with 15+ form fields
- **ProjectDetails**: Full project view with editing, saving, and deletion
- **ScoringPanel**: 8-dimension scoring interface with real-time calculation
- **ProjectCard**: Visual project cards with hover actions and delete confirmation
- **Dashboard**: Overview with filtering, search, and statistics

#### ✓ German UI Labels
- Complete German localization throughout all components
- Proper pluralization and context-aware labels
- German error messages and confirmations

### Phase 2: Advanced Features

#### ✓ Benchmarking Page (`BenchmarkPage.tsx`)
- **Multi-Project Comparison**:
  - Select up to all projects for comparison
  - Real-time metric comparison
- **Radar Chart Visualization** (Recharts):
  - 5 key dimensions visualized
  - Multiple projects overlay
  - Color-coded for easy distinction
- **Diverging Bar Charts**:
  - Compare individual projects against portfolio average
  - Shows delta (difference) for each dimension
  - Color-coded positive/negative deviation
- **Comparison Statistics**:
  - Side-by-side metric comparison table
  - Portfolio-wide averages
  - Performance deltas

#### ✓ Export/Import Functionality (`SettingsPage.tsx`)
- **Export Formats**:
  - JSON: Structured format for data processing
  - CSV: For Excel/spreadsheet applications
  - Automatic timestamp in filenames
- **Import Projects**:
  - Upload JSON files with projects
  - Validation and error handling
  - Merge or replace strategy

#### ✓ Backup & Restore
- **Create Backups**:
  - Full backup with timestamp
  - Complete project data including metrics
  - Single-file restore format
- **Restore from Backup**:
  - Load .backup.json files
  - Full data restoration
  - Validation before import

#### ✓ Settings Page Features
- **Theme Toggle**:
  - Dark mode (default)
  - Light mode (future)
  - Persistent user preference storage
- **Data Management**:
  - Comprehensive backup/restore UI
  - Import/export dialogs
  - Confirmation for destructive actions
- **Danger Zone**:
  - Clear all data function
  - Double-confirmation for safety

## 📁 Project Structure

```
src/
├── components/
│   ├── Dashboard.tsx           # Main dashboard with filtering
│   ├── ProjectList.tsx         # Grid view of projects
│   ├── ProjectCard.tsx         # Individual project card with delete
│   ├── ProjectForm.tsx         # Create/edit form (NEW)
│   └── ScoringPanel.tsx        # 8D scoring interface
├── pages/
│   ├── ProjectDetails.tsx      # Detail view with editing
│   ├── BenchmarkPage.tsx       # Comparison & radar charts (NEW)
│   └── SettingsPage.tsx        # Settings & data management (NEW)
├── services/
│   ├── db.ts                   # Database adapter (IPC + localStorage)
│   ├── scoring.ts              # Scoring utilities
│   ├── scoring-engine.ts       # Scoring calculation (NEW)
│   ├── config.ts               # Configuration
│   └── format.ts               # Localization & formatting
├── types/
│   └── index.ts                # TypeScript definitions
└── App.tsx                     # Main app with routing (UPDATED)

shared/
└── types.ts                    # Shared interfaces
```

## 🎯 Scoring Algorithm Details

### Normalization Strategy

Each metric is normalized to 0-1 scale before weighting:

1. **Automatisierung** (0-100%): Direct percentage division
2. **Aufwand** (hours/month): Inverse scale (less is better), 40h = 100%
3. **Umsatz** (EUR): Log scale (€100k = 100%)
4. **ROI** (%): Direct percentage normalization
5. **Skalierbarkeit** (1-10): Linear from 1→0 to 10→1
6. **Konkurrenz** (1-10): Inverse (10→0 to 1→1, less competition is better)
7. **Entwicklungspotential** (1-10): Linear from 1→0 to 10→1
8. **Zukunftsfähigkeit** (1-10): Linear from 1→0 to 10→1

### Score Calculation

```
Score = Σ(normalized_value × weight × 100) for each dimension
```

Example scores:
- All metrics at 50th percentile = Score 50 (Beobachten tier)
- High revenue + ROI + scalability = Score 75+ (Skalieren tier)
- Low effort + good automation = Strong contributing factors

## 🔧 Usage Examples

### Creating a Project
1. Click "+ Neues Projekt" button
2. Fill in project details (name, description, etc.)
3. Enter investment costs and hourly rate
4. Set metrics (revenue, effort, ratings)
5. Click "Speichern" - score auto-calculates

### Comparing Projects
1. Navigate to "📈 Benchmarking"
2. Select 2-3 projects to compare
3. View radar chart overlay
4. Check diverging bars against portfolio average
5. Review comparison statistics table

### Exporting Data
1. Navigate to "⚙️ Einstellungen"
2. Choose export format (JSON or CSV)
3. Download automatically generated file
4. Use in spreadsheets or external tools

### Backing Up Data
1. Navigate to "⚙️ Einstellungen"
2. Click "🔐 Backup erstellen"
3. Save .backup.json file
4. Later: "↩️ Aus Backup wiederherstellen" to load

## 📊 Technology Stack

- **React 18**: UI framework
- **TypeScript**: Type-safe development
- **Recharts**: Data visualization (radar, bar charts)
- **TailwindCSS**: Utility-first styling
- **Electron (optional)**: Desktop app with IPC
- **Better-SQLite3**: Database (Electron only)
- **localStorage**: Browser fallback storage

## 🚀 Getting Started

```bash
# Development
npm run dev          # Web dev server
npm run dev:electron # Electron dev

# Build
npm run build        # Web build
npm run build:app    # Electron app

# Type checking
npm run type-check   # TypeScript validation
```

## 📋 Testing Workflow

1. **Create Test Project**:
   - Name: "Test Automation"
   - Description: "Workflow automation tool"
   - Revenue: €2,000/month
   - Effort: 15 hours/month
   - Scores should calculate automatically

2. **View Scoring**:
   - Check "Gesamt-Score" display
   - Verify tier assignment
   - Review individual dimension scores

3. **Test Benchmarking**:
   - Create 2-3 more projects
   - Go to Benchmarking page
   - Select all projects
   - Verify radar chart and comparisons

4. **Test Export/Import**:
   - Export as JSON
   - Clear all data
   - Import JSON file back
   - Verify all projects restored

## ⚠️ Important Notes

- **Electron IPC**: When running in Electron, the app uses IPC to communicate with main process for SQLite operations
- **localStorage Fallback**: If IPC fails, automatically falls back to browser localStorage
- **Score Recalculation**: Scores are automatically recalculated when metrics change
- **Tier Reassignment**: Tier automatically updates based on new score
- **No External API**: Fully offline-capable with optional sync backend support

## 🎨 UI/UX Features

- **Dark Theme**: Modern dark slate color scheme
- **Responsive Design**: Works on desktop and tablet
- **Real-time Feedback**: Immediate score calculation
- **Hover Actions**: Edit/delete buttons appear on hover
- **Loading States**: Spinner feedback during operations
- **Error Handling**: Clear error messages with retry options
- **Confirmation Dialogs**: Safety checks for destructive actions
- **Progress Indicators**: Visual feedback for async operations

## 📝 German Terminology Mapping

| English | German | Component |
|---------|--------|-----------|
| Revenue | Umsatz | Metrics |
| Effort | Aufwand | Metrics |
| Scalability | Skalierbarkeit | Metrics |
| Competition | Konkurrenz | Metrics |
| ROI | ROI | Metrics |
| Scale | Skalieren | Tier |
| Expand | Ausbauen | Tier |
| Monitor | Beobachten | Tier |
| Stop | Einstellen | Tier |
| Score | Bewertung | UI |
| Project | Projekt | UI |
| Settings | Einstellungen | Navigation |
| Benchmark | Benchmarking | Page |
| Delete | Löschen | Action |
| Save | Speichern | Action |

## 🔒 Error Handling

All operations include:
- Try-catch error boundaries
- User-friendly error messages in German
- Automatic retry mechanisms
- State rollback on failure
- Confirmation dialogs for destructive operations

## 🎯 Production Readiness

✅ TypeScript strict mode
✅ Error boundary handling
✅ Input validation
✅ Fallback mechanisms
✅ German UI throughout
✅ Performance optimizations (memoization)
✅ Responsive design
✅ Accessibility considerations
✅ Code organization
✅ Component reusability

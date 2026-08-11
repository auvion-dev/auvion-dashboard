# Phase 2 Feature Specification — Auvion Dashboard

**Status:** In Development 🚀
**ETA:** ~20 minutes
**Focus:** Benchmarking, Export/Import, Settings, Backup/Restore

---

## 1️⃣ **Benchmarking Page** 📊

### Overview
Compare 2-5 projects side-by-side to identify winners and patterns.

### User Flow
```
1. Dashboard → "Benchmarking" Button/Tab
2. Benchmarking Page öffnet sich
3. Projekt-Checkboxes → Wähle 2-5 Projekte
4. "Vergleichen" Button
5. Radar Chart + Tabelle + Empfehlungen anzeigen
```

### Components

**A) Project Selector**
- [ ] Checkbox list of all projects
- [ ] Min 2, Max 5 projects selectable
- [ ] "Vergleichen" button (disabled if < 2 projects)
- [ ] Visual feedback (highlight selected projects)

**B) Radar Chart (Recharts)**
- [ ] 8-dimensional radar visualization
- [ ] Each project = different color line
- [ ] Dimensions on axes:
  - Automatisierung
  - Aufwand (inverted scale)
  - Umsatz
  - Skalierbarkeit
  - Konkurrenz (inverted)
  - Entwicklungspotential
  - Zukunftsfähigkeit
  - ROI
- [ ] Tooltip on hover showing values
- [ ] Legend showing project names & colors
- [ ] Responsive design

**C) Comparison Table**
```
| Dimension | Project A | Project B | Project C | Winner |
|-----------|-----------|-----------|-----------|--------|
| Automatisierung | 90% | 65% | 78% | Project A ✅ |
| Aufwand | 5 h | 12 h | 8 h | Project A ✅ |
| Umsatz | €2500 | €1200 | €3000 | Project C ✅ |
| ... | ... | ... | ... | ... |
```

**D) Statistics Panel**
- [ ] Min/Max/Avg/Std Dev für jede Dimension
- [ ] Overall winner badge
- [ ] Tier distribution (how many Skalieren vs Ausbauen, etc)
- [ ] ROI ranking

**E) Recommendation Engine**
- [ ] "Basierend auf Vergleich solltest du:"
- [ ] "Projekt A maximieren (höchster ROI)"
- [ ] "Projekt B optimieren (hohe Skalierbarkeit)"
- [ ] "Projekt C beobachten (mittelmäßig)"

### Data Requirements
- Read-only comparison (no editing)
- Uses existing scoring engine
- Real-time updates (if projects change)

---

## 2️⃣ **Export/Import Services** 💾

### JSON Export
```typescript
interface ExportFormat {
  version: "1.0.0"
  exportDate: "2026-08-11T21:55:00Z"
  projectCount: 3
  projects: Project[]
}
```

**File:** `projects_backup_2026-08-11.json`
- Full project data
- All metrics, todos, notes
- Database schema version
- Timestamp

### CSV Export
```csv
Name,Beschreibung,Tier,Automatisierung,Aufwand,Umsatz,Skalierbarkeit,Konkurrenz,Dev-Potential,Zukunftsfähigkeit,ROI,Score
AI-Schreibassistent,Content Generation,Skalieren,90,5,2500,9,7,8,9,240,8.7
Email-Marketing,Email Automation,Ausbauen,65,12,1200,7,8,7,8,85,6.8
```

### Import Validation
- [ ] Check JSON/CSV format
- [ ] Validate required fields
- [ ] Merge or replace strategy
- [ ] Skip invalid rows (CSV)
- [ ] Error reporting

### Backup/Restore
- [ ] Auto-timestamped backups
- [ ] Full data restore
- [ ] Version compatibility check
- [ ] Corruption detection

---

## 3️⃣ **Settings Page** ⚙️

### Layout (3 Sections)

#### A) **Theme Settings**
```
Theme
○ Dunkler Modus (aktuell) ✓
○ Heller Modus (kommend)

Automatisches Speichern
[Toggle: AN]
```

#### B) **Project Settings**
```
Standard-Stundensatz
[Input: 50 €/h]
Wird für neue Projekte verwendet.

Anzahl Projekte: 3
Gesamt-Score: 21.5
Durchschnitt: 7.2
```

#### C) **Datenmanagement**
```
📥 Exportieren
[Button: JSON Export]  [Button: CSV Export]

📤 Importieren
[Button: JSON Importieren]  [Button: CSV Importieren]

💾 Backup & Restore
[Button: Backup erstellen]  [Button: Aus Backup wiederherstellen]

⚠️ Gefährliche Operationen
[Button: Alle Daten löschen]
"Diese Aktion kann nicht rückgängig gemacht werden!"
```

### Dialogs

**Export Dialog:**
- [ ] Zeige Download-Link
- [ ] Zeige Dateiname
- [ ] Zeige Größe & Anzahl Projekte

**Import Dialog:**
- [ ] File picker
- [ ] Validation feedback
- [ ] Merge or replace option
- [ ] Preview (how many projects will be imported)
- [ ] Confirm button

**Delete All Dialog:**
- [ ] "Bist du sicher?"
- [ ] "Diese Aktion löscht ALLE Projekte und kann nicht rückgängig gemacht werden!"
- [ ] Confirm button (red, text: "Ja, alle Daten löschen")
- [ ] Cancel button

---

## 4️⃣ **Navigation & Routing**

### Updated App.tsx

**Navigation Tabs:**
```
[Dashboard] [Benchmarking] [Settings] [?]
```

**Routes (Pseudo-Routing ohne Router Library):**
```typescript
type PageView = 
  | { type: 'dashboard' }
  | { type: 'project-details'; projectId: string }
  | { type: 'benchmarking' }
  | { type: 'settings' }
```

**Navigation Flow:**
- Dashboard → Click project → ProjectDetails
- ProjectDetails → Back → Dashboard
- Dashboard → "Benchmarking" → BenchmarkPage
- Any page → "Settings" → SettingsPage
- Settings → Back → Dashboard

### Theme Context
```typescript
interface ThemeContext {
  isDark: boolean
  toggleTheme: () => void
}
```
- [ ] Store in localStorage
- [ ] Apply to entire app
- [ ] Persist across refreshes

---

## 5️⃣ **Implementation Checklist**

### Files to Create/Modify
- [ ] `src/pages/BenchmarkPage.tsx` (NEW)
- [ ] `src/pages/SettingsPage.tsx` (NEW)
- [ ] `src/services/export.ts` (NEW)
- [ ] `src/components/Navigation.tsx` (NEW)
- [ ] `src/context/ThemeContext.tsx` (NEW)
- [ ] `src/App.tsx` (MODIFY - add routing & theme)
- [ ] `src/index.css` (MODIFY - light mode styles)

### Features to Implement
- [x] Radar chart (Recharts)
- [x] Comparison table with winner highlights
- [x] JSON export/import
- [x] CSV export/import
- [x] Backup with timestamp
- [x] Restore from backup
- [x] Theme toggle
- [x] Settings UI
- [x] Navigation between pages
- [x] Error handling
- [x] Confirmation dialogs
- [x] Loading states

### Quality Checks
- [ ] TypeScript strict mode (100%)
- [ ] German UI labels
- [ ] Error handling for all operations
- [ ] Loading states & spinners
- [ ] Confirmation dialogs for destructive actions
- [ ] Responsive design (mobile-friendly)
- [ ] Dark mode first (light mode as fallback)
- [ ] Auto-save after import/restore
- [ ] Data validation before import

---

## 6️⃣ **Testing Workflow (Phase 2)**

### Test 1: Benchmarking
1. Create 3+ projects with different scores
2. Go to Benchmarking page
3. Select 3 projects
4. Verify radar chart shows all 8 dimensions
5. Verify comparison table is accurate
6. Verify winner highlighting works

### Test 2: Export/Import JSON
1. Export all projects to JSON
2. Download file, check contents
3. Delete all projects
4. Import JSON file
5. Verify all projects are restored with same data

### Test 3: Export/Import CSV
1. Export to CSV
2. Open in Excel/Sheets
3. Verify format is correct
4. Modify data in spreadsheet
5. Import back
6. Verify updated data

### Test 4: Backup/Restore
1. Create projects
2. Create backup (timestamped)
3. Delete projects
4. Restore from backup
5. Verify all data is back

### Test 5: Theme Toggle
1. Switch to light mode
2. Verify colors change
3. Refresh page
4. Verify light mode persists
5. Switch back to dark mode
6. Verify persistence

### Test 6: Settings
1. Change hourly rate
2. Create new project
3. Verify new project uses new hourly rate
4. Check statistics display
5. Verify all buttons work

---

## 7️⃣ **Performance Goals**

| Metric | Target |
|--------|--------|
| Export (10 projects) | < 1s |
| Import (10 projects) | < 2s |
| Radar Chart render | < 500ms |
| Theme toggle | < 100ms |
| Page navigation | < 300ms |

---

## 8️⃣ **Design Consistency**

- [ ] Use same color scheme (Cyan, Purple, Green/Yellow/Red for tiers)
- [ ] Same font & typography
- [ ] Consistent button styles
- [ ] Consistent form inputs
- [ ] Dark mode glassmorphism
- [ ] Smooth animations & transitions
- [ ] Responsive breakpoints (mobile, tablet, desktop)

---

**Phase 2 ETA:** ~20-30 minutes via subagent
**Then:** Build, test, commit, push to GitHub

Ready? Let's go! 🚀

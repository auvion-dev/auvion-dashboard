# TESTING.md — Auvion Dashboard QA Checklist

## Pre-Launch Checklist (Manual)

### Installation & Setup
- [ ] `npm install` completes without errors
- [ ] `.env.example` → `.env` (set VITE_DEFAULT_HOURLY_RATE=50)
- [ ] `npm run dev:web` opens http://localhost:5173 (no errors in console)
- [ ] `npm run build:app` completes (creates `dist/` folder)
- [ ] Electron app launches from built binary (no white screen)

### Dashboard Page
- [ ] Dashboard loads with 0 projects (shows empty state: "Keine Projekte yet")
- [ ] "Neues Projekt" button is visible and clickable
- [ ] Key metrics cards display (Total Projects, Avg Automation, Monthly Revenue, Highest ROI)
- [ ] Cards scale/glow on hover (glassmorphism effect visible)

### Project Creation
- [ ] New Project form opens on "Neues Projekt" button click
- [ ] Form fields: Name (required), Description, Tags, Investment (€), Hourly Rate (defaults to VITE_DEFAULT_HOURLY_RATE)
- [ ] Submit button is disabled if Name is empty
- [ ] After creation, project appears in list immediately
- [ ] Form resets after submit
- [ ] New project gets ID (UUID) and created_at timestamp

### Project List View
- [ ] Projects display in responsive grid (3 columns on desktop)
- [ ] Each card shows: Name, Description, Status badge, Overall Score, 3 key metrics (Revenue, Automation, Scalability)
- [ ] Cards have hover effects (scale, glow, quick-action buttons)
- [ ] Quick-action buttons: Edit, Duplicate, Archive (only on hover)
- [ ] Filter dropdown: Status (All/Active/Paused/Archived)
- [ ] Tag filter (if tags implemented)
- [ ] Sorting: By Name, Score, Revenue (ascending/descending)

### Scoring Panel
- [ ] All 8 dimension sliders visible and interactive
  - [ ] Automation (%)
  - [ ] Effort (hours/month)
  - [ ] Revenue (€/month)
  - [ ] Scalability (1-10)
  - [ ] Competition (1-10)
  - [ ] Dev Potential (1-10)
  - [ ] Future Readiness (1-10)
  - [ ] ROI (%) — read-only, calculated
- [ ] Sliders update values in real-time
- [ ] Overall Score recalculates on every slider change
- [ ] Tier badge updates (Skalieren / Ausbauen / Beobachten / Einstellen)
- [ ] Tier color reflects status (green for Skalieren, yellow for Ausbauen, etc.)

### Project Detail Page
- [ ] Page loads without errors
- [ ] Left column: Scoring panel (as above)
- [ ] Center column: Todo list + progress bar
- [ ] Right column: Metadata (Created, Updated, Tags)
- [ ] All edits auto-save (no "Save" button needed)
- [ ] Changes reflect in main list immediately

### Todos
- [ ] "Add Todo" button creates new empty todo
- [ ] Todo items are editable (click to edit title)
- [ ] Checkbox toggles done/pending status
- [ ] Drag-to-reorder works (visual feedback)
- [ ] Delete button removes todo
- [ ] Progress bar updates correctly (completed / total)

### Notes / Lessons Learned
- [ ] "Add Note" button opens form
- [ ] Note categories: Observation, Lesson, Bug, Idea
- [ ] Notes display in reverse-chronological order (newest first)
- [ ] Delete button removes note
- [ ] Markdown rendering (if enabled)

### Benchmarking
- [ ] Benchmarking page accessible from main nav
- [ ] "New Comparison" button opens comparison wizard
- [ ] Can select 2-5 projects to compare
- [ ] Radar chart renders all 8 dimensions
- [ ] Table shows detailed comparison with winner highlights
- [ ] Export to PDF button (future: saves PDF)

### Settings Page
- [ ] Theme toggle works (dark ↔ light mode)
- [ ] "Backup Database" button downloads JSON file
- [ ] "Restore from Backup" button opens file picker
- [ ] About section shows version (1.0.0-alpha)

### Data Persistence
- [ ] Projects persist after app restart
- [ ] Scoring changes save to database
- [ ] Todos persist
- [ ] Notes persist
- [ ] Database file exists at `%APPDATA%/Auvion/auvion.db` (or Electron userData path)

### Accessibility (A11y)
- [ ] All form inputs have labels
- [ ] Keyboard navigation: Tab through all interactive elements
- [ ] Focus indicators visible (bright outline)
- [ ] Color contrast ≥ 4.5:1 (WCAG AA)
- [ ] Screen reader reads project names and scores

### Performance
- [ ] App startup < 2 seconds
- [ ] Dashboard loads < 500ms
- [ ] Scrolling 100 projects is smooth (60fps, no jank)
- [ ] Database queries < 100ms

### Edge Cases
- [ ] Project with very long name doesn't break layout
- [ ] Project with no description displays correctly
- [ ] Very large revenue (€1M+) scales correctly
- [ ] Effort = 0 (fully automated) handles ROI edge case
- [ ] Deleting a project removes all related todos/notes
- [ ] Rapid slider changes don't cause lag

### Browser/Platform
- [ ] Electron app (Windows x64)
- [ ] Web dev mode (Safari, Chrome, Firefox)
- [ ] Responsive on mobile (1024px breakpoint)

---

## Automated Tests (Phase 3)

### Unit Tests (Vitest)
```bash
npm run test
```
- Scoring calculation (all 8 dimensions)
- ROI calculation edge cases
- Tier assignment (correct boundaries)

### E2E Tests (Playwright)
```bash
npm run test:e2e
```
- Full user flow: Create → Score → Compare → Export
- Database persistence across sessions

---

**Last Updated:** 2026-08-11

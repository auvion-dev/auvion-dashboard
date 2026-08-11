# DEVELOPMENT ROADMAP — Auvion Dashboard

## Phase 1: MVP (Current)
- [x] Project scaffold (React, Electron, TypeScript, TailwindCSS)
- [x] Database schema (SQLite)
- [ ] Project CRUD (Create, Read, Update, Delete)
- [ ] 8-Dimensional Scoring UI
- [ ] Dashboard with key metrics
- [ ] Project Cards with mini-scores
- [ ] Electron packaging for Windows

## Phase 2: Core Features (Week 2-3)
- [ ] Project comparison (Benchmarking view)
- [ ] Todos & Progress tracking
- [ ] Notes/Lessons learned timeline
- [ ] Export to JSON/CSV
- [ ] Data import (from JSON/CSV)
- [ ] Search & filter projects
- [ ] Drag-to-reorder todos

## Phase 3: Polish & Optimization (Week 4)
- [ ] Virtual scrolling for large lists
- [ ] Memoized components (perf)
- [ ] Keyboard shortcuts (Cmd+N for new project, etc.)
- [ ] Undo/Redo for edits
- [ ] Dark/Light theme toggle
- [ ] Settings page (hourly rate, backup, restore)

## Phase 4: Advanced (Future)
- [ ] Cloud sync (optional backend)
- [ ] Collaborative editing (multiple users)
- [ ] AI suggestions ("Try automating X")
- [ ] Webhook integrations
- [ ] REST API for third-party tools
- [ ] Mobile companion app
- [ ] macOS & Linux releases

## Known Decisions
- **Per-project hourly rate** (not global yet) — easy to change in Phase 3
- **SQLite** only (no cloud DB) — cloud sync deferred to Phase 4
- **German UI** matching README (i18n deferred)
- **Colorblind-accessible charts** (one color, varying intensity)

## Testing Strategy
- [ ] Unit tests (scoring logic)
- [ ] E2E tests (Electron via Playwright)
- [ ] Manual QA checklist (TESTING.md)

## Performance Targets
- App startup: < 2s
- Dashboard load: < 500ms
- List scroll (100 projects): smooth 60fps
- Database queries: < 100ms

---
**Version:** 1.0.0-alpha
**Last Updated:** 2026-08-11

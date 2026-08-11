# Auvion Dashboard

Performance-Tracking-System für Online-Experimente und Geldverdien-Projekte.

**Ziel:** Systematisch testen, messen, optimieren — was funktioniert wirklich und was nicht.

## Features
- 📊 **Projektübersicht** — alle Experimente zentral
- 🎯 **Scoring-System** — Projekte nach 8+ Kriterien bewerten & vergleichen
- 📈 **Benchmarking** — Projekte gegeneinander messen
- ✅ **Todo-Management** — Schritte, Fortschritt, Lessons Learned
- 📉 **Performance-Metriken**:
  - Automatisierungsgrad (0-100%)
  - Aufwand (Stunden/Monat)
  - Eingespielter Umsatz (€)
  - Skalierbarkeit (1-10)
  - Konkurrenz-Intensität (1-10)
  - Weiterentwicklungspotential (1-10)
  - Zukunftsfähigkeit (1-10)
  - ROI & Break-Even

## Tech-Stack
- **Frontend:** React 18 + TypeScript + TailwindCSS
- **Desktop-App:** Electron (Windows/macOS/Linux)
- **Backend:** Optional FastAPI für Remote-Sync
- **Datenbank:** SQLite (lokal) + JSON-Export
- **Build:** Vite + electron-builder

## Projektstruktur
```
auvion-dashboard/
├── src/
│   ├── components/       # React-Komponenten
│   ├── pages/            # Seiten (Dashboard, Projekte, Details)
│   ├── services/         # API, Datenbank, Export
│   ├── types/            # TypeScript-Interfaces
│   └── App.tsx
├── electron/             # Electron main process
├── public/               # Assets
├── package.json
└── vite.config.ts
```

## Setup & Development
```bash
# Install
npm install

# Dev Mode (Hot-Reload)
npm run dev

# Build Desktop App
npm run build:app

# Build Web
npm run build:web
```

## Roadmap
- [x] Projekt-Setup
- [ ] DB-Schema & Datenbank
- [ ] Dashboard-Layout
- [ ] Projekt-CRUD (Create, Read, Update, Delete)
- [ ] Scoring-Engine
- [ ] Export/Import (CSV, JSON)
- [ ] Electron Packaging
- [ ] Cloud-Sync (optional)

---

**Autor:** Auvion (Florian + Hermes)
**Lizenz:** Private
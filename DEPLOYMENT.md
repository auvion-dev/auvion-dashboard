# DEPLOYMENT.md — Auvion Dashboard Release Guide

## Development Build

```bash
npm run dev        # Hot-reload development
npm run dev:web    # Web-only (no Electron)
```

## Production Build

### Web-Only Release

```bash
npm run build
# Output: dist/ folder with static files
# Can be deployed to Netlify, Vercel, GitHub Pages, etc.
```

### Desktop App (Electron + Installer)

```bash
npm run build:app
# Outputs:
# - dist/ folder (web build)
# - Hermes.exe (Standalone executable)
# - Auvion-Dashboard-Setup-x.x.x.exe (Windows Installer via NSIS)
```

## Electron Builder Configuration

See `package.json` build section:
- **Target**: NSIS (Windows installer) + Portable EXE
- **App ID**: com.auvion.dashboard
- **Sign & Edit**: Currently disabled (can add code signing later)

## Database

### SQLite Location

**Electron:** `%APPDATA%/Auvion/auvion.db`
**Web (localStorage):** Browser's IndexedDB

### Migrations

Database schema is auto-created on first run. No manual migrations needed.

To reset: Delete `auvion.db` and restart app.

## Environment Variables

Create `.env.local` in project root:

```
VITE_DEFAULT_HOURLY_RATE=50
VITE_API_BASE_URL=http://localhost:3000  # For future cloud sync
```

## Performance Optimization

### Code Splitting

- Vite automatically chunks components
- Lazy-load heavy components on demand

### Caching

- Service Worker caching (future: add workbox)
- Browser cache headers optimized

### Bundle Size

Current: ~500KB gzipped (acceptable)

Target: < 400KB (phase 3 optimization)

## CI/CD Pipeline (Planned)

```yaml
# GitHub Actions workflow (future)
on:
  push:
    tags: ['v*']

jobs:
  build:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm run build:app
      - run: npm run test
      - uses: softprops/action-gh-release@v1
        with:
          files: |
            dist/*
            Auvion-Dashboard-Setup-*.exe
```

## Release Checklist

- [ ] Bump version in `package.json`
- [ ] Update `ROADMAP.md` with completed features
- [ ] Run `npm run test` (when tests are added)
- [ ] Build: `npm run build:app`
- [ ] Test built executable on Windows
- [ ] Create GitHub Release tag
- [ ] Upload installer to GitHub Releases
- [ ] Announce to users

## Rollback

If a release breaks production:

1. Delete GitHub Release
2. Rebuild from previous tag
3. Re-release with rollback version

## Update Strategy (Future)

Electron-updater integration planned for phase 3:
- Auto-check for updates
- Delta updates (only download changes)
- User notification & download UI
- Safe rollback if update fails

## Security

### Current

- Electron sandboxing enabled
- Context isolation enabled
- No nodeIntegration
- IPC validates all messages

### Future

- Code signing for Windows
- SSL certificate pinning for API calls
- CSP (Content Security Policy) headers

## Monitoring (Future)

- Sentry error tracking
- Posthog analytics
- Database size monitoring

---

**Version:** 1.0.0-alpha

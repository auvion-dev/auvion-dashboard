# Auvion Dashboard - Quick Start Guide

## Installation & Setup

```bash
# Clone or navigate to project
cd C:\Users\isi1s\Desktop\Projekte\auvion-dashboard

# Install dependencies (if needed)
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Running the Application

### Web Version
```bash
npm run dev
# Opens at http://localhost:5173
```

### Electron App (Desktop)
```bash
npm run dev:electron
# Launches Electron window with desktop integration
```

## Project Workflow

### 1. Create Your First Project
1. Click **"+ Neues Projekt"** button
2. Fill in project details:
   - **Name**: e.g., "Dashboard Automation"
   - **Description**: What the project does
   - **Status**: Active/Paused/Archived
3. Enter investment details:
   - Upfront costs (setup)
   - Monthly maintenance costs
   - Your hourly rate (€/h)
4. Fill in project metrics:
   - **Umsatz** (Revenue): Monthly income €
   - **Aufwand** (Effort): Hours per month
   - **Automatisierung** (Automation): %
   - **ROI**: Return on investment %
   - **Skalierbarkeit** (Scalability): 1-10 rating
   - **Konkurrenz** (Competition): 1-10 rating
   - **Entwicklungspotential**: 1-10 rating
   - **Zukunftsfähigkeit** (Future-readiness): 1-10 rating
5. Click **"✓ Speichern"** - Score calculates automatically!

### 2. Understand Your Score

The **Gesamt-Score** (Overall Score) is calculated from:
- 20% Revenue
- 15% ROI
- 15% Scalability
- 10% each for other dimensions

**Score Ranges:**
- **80-100**: 🚀 **Skalieren** - Excellent, scale actively
- **60-79**: 📈 **Ausbauen** - Good, expand gradually
- **40-59**: 👁️ **Beobachten** - Monitor, needs improvement
- **0-39**: 🛑 **Einstellen** - Problematic, consider stopping

### 3. Dashboard Overview

Your dashboard shows:
- **Gesamt** (Total): Number of projects
- **Skalieren**: High-value projects
- **Ausbauen**: Growing projects
- **Beobachten**: Monitoring projects
- **Einstellen**: Projects to reconsider
- **Durchschnittliche Bewertung**: Portfolio average

**Actions:**
- Click project card to edit
- Hover to see Edit/Delete buttons
- Use tier filters for quick viewing
- Search projects by name or description

### 4. Benchmarking - Compare Projects

1. Go to **📈 Benchmarking** tab
2. Select 2-3 projects to compare
3. View comparison data:
   - **Radar Chart**: 5D visual overlay
   - **Diverging Bars**: vs. portfolio average
   - **Statistics Table**: Detailed metrics

Helps you identify:
- Which projects excel at what
- Strengths and weaknesses
- Portfolio optimization opportunities

### 5. Export Your Data

Go to **⚙️ Einstellungen** (Settings):

**Export as JSON:**
- Use for data analysis tools
- Structured format for processing
- Preserves all data exactly

**Export as CSV:**
- Open in Excel or Google Sheets
- Share with team members
- Print reports

**File naming:** `auvion-projects-YYYY-MM-DD.json`

### 6. Backup & Restore

**Create Backup:**
1. Go to Settings
2. Click **🔐 Backup erstellen**
3. Save file somewhere safe
4. Includes timestamp: `auvion-backup-YYYY-MM-DD.backup.json`

**Restore from Backup:**
1. Go to Settings
2. Click **↩️ Aus Backup wiederherstellen**
3. Select your .backup.json file
4. All projects restored instantly

### 7. Import Projects

1. Go to Settings
2. Click **📂 Datei auswählen** (Import section)
3. Select JSON file with projects
4. Projects merged into dashboard

### 8. Settings & Customization

**Theme:** Dark/Light mode toggle (Dark is default)

**Data Management:**
- Export to JSON/CSV
- Backup & restore
- Import from file
- Clear all data (⚠️ irreversible)

## Example Metrics

### High-Performing Project (Score 85+)
- Revenue: €5,000+/month
- Effort: 5-10 hours/month
- Automation: 80%+
- ROI: 50%+
- Scalability: 8/10
- Competition: Low (1-3/10)
- Result: **🚀 Skalieren**

### Medium Project (Score 65)
- Revenue: €2,000/month
- Effort: 20-30 hours/month
- Automation: 50%
- ROI: 20%
- Scalability: 6/10
- Result: **📈 Ausbauen**

### Problem Project (Score 35)
- Revenue: €500/month
- Effort: 40+ hours/month
- Automation: 0%
- ROI: -10% (losing money)
- Scalability: 2/10
- Result: **🛑 Einstellen**

## Tips & Best Practices

### Scoring Tips
- Be honest with metrics - realistic data helps decision-making
- Update scores regularly as projects evolve
- Use tiers to prioritize portfolio optimization
- Track historical scores to see trends

### Benchmarking Tips
- Compare against portfolio average
- Identify underperformers
- Learn from top projects
- Set improvement targets

### Data Management Tips
- Backup regularly (weekly recommended)
- Export quarterly for records
- Version control with timestamps
- Share exports with team

### Performance Tips
- Delete old/archived projects to clean up
- Use search/filters for large portfolios
- Archive paused projects instead of deleting
- Review dashboard monthly

## Keyboard Shortcuts

- `Escape` in modals = Close
- `Tab` = Navigate form fields
- `Enter` in form = Submit (when valid)

## Browser Compatibility

**Supported:**
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Electron 31+

**Required:**
- JavaScript enabled
- LocalStorage available
- 10 MB disk space for backups

## Troubleshooting

### Score Not Updating
- Click save to recalculate
- Check metric values are valid
- Refresh page if needed

### Export Not Working
- Check browser permissions for downloads
- Clear browser cache
- Try different export format

### Import Failing
- Verify JSON file is valid
- Check file size (should be small)
- Ensure file isn't corrupted

### Data Not Persisting
- Check localStorage is enabled
- For Electron: Verify IPC is working
- Try export/import as backup

## Contact & Support

For issues or feature requests:
1. Check IMPLEMENTATION.md for full documentation
2. Review COMPLETION_REPORT.md for technical details
3. Check code comments for specific logic

## Quick Command Reference

```bash
npm run dev           # Start web dev server
npm run build         # Production build
npm run type-check    # TypeScript validation
npm run lint          # Code linting
npm run dev:electron  # Electron dev mode
npm run build:app     # Build Electron app
```

---

**Happy project scoring!** 🚀

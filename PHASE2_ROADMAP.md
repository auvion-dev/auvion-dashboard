# Phase 2 — Advanced Features Roadmap

**Status:** In Development 🚀
**Estimated Completion:** ~30 minutes
**Target:** Full export/import, benchmarking, settings & backup functionality

---

## 🎯 What's Coming in Phase 2

### 1. **Benchmarking Page** — Compare Projects
- **Select 2-5 projects** for side-by-side comparison
- **Radar Chart** visualization (8 dimensions)
- **Comparison Table** with winner highlights
- **Statistical Summary** (min, max, avg)
- **Smart Recommendations** based on scores
- **Export Comparison** (optional: as PNG or PDF)

**Example:**
```
Comparing: [✓] AI-Schreibassistent, [✓] Email-Marketing, [ ] Other Project

Radar Chart: Zeigt visuell, welches Projekt in welcher Dimension führt
Tabelle: Automatisierung: AI (90%) > Email (65%) ✅ AI wins
Empfehlung: "Maximiere AI-Schreibassistent (höchster ROI)"
```

---

### 2. **Export/Import** — Backup & Data Portability

#### **JSON Export**
- Full backup of all projects, metrics, todos, notes
- Timestamped filename: `projects_backup_2026-08-11_21-55.json`
- Includes schema version for compatibility
- Use case: Cloud backup (Google Drive, Dropbox, etc)

#### **CSV Export**
- Spreadsheet format for Excel/Google Sheets
- Easy to analyze in other tools
- All metrics in columns
- Use case: Data analysis, sharing with team

#### **JSON Import**
- Restore from backup file
- Merge or replace strategy
- Validation & error reporting
- Auto-save after import

#### **CSV Import**
- Batch import from spreadsheet
- Validate each row
- Skip invalid data
- Detailed error feedback

---

### 3. **Backup & Restore** — Complete Database Recovery

**Backup:**
```
Settings → Datenmanagement → "Backup erstellen"
→ Downloads: projects_backup_2026-08-11_21-55.json (5KB)
```

**Restore:**
```
Settings → Datenmanagement → "Aus Backup wiederherstellen"
→ Select file → Confirm → All data restored ✅
```

**Features:**
- Timestamped backups
- Version compatibility check
- Corruption detection
- Full data integrity

---

### 4. **Settings Page** — Configuration Hub

#### **A) Theme Settings**
```
Appearance
○ Dunkler Modus (currently selected) ✓
○ Heller Modus (coming later)

Automatisches Speichern
[Toggle: ON]
```

#### **B) Project Statistics**
```
Anzahl Projekte: 5
Gesamt-Score: 42.5
Durchschnitt: 8.5
Höchster Score: 9.2
Niedrigster Score: 6.1
```

#### **C) Default Settings**
```
Standard-Stundensatz
[Input Field: 50 €/h]
Wird für neue Projekte verwendet.

[Save Button]
```

#### **D) Data Management**
```
📊 Export
[JSON Export]  [CSV Export]

📥 Import
[Import from JSON]  [Import from CSV]

💾 Backup
[Create Backup]  [Restore from Backup]

⚠️ Delete All Data
[Delete All] (Red, Confirmation Required)
```

---

### 5. **Navigation Updates**

**Top Navigation Bar:**
```
┌─────────────────────────────────────────────────┐
│ [Dashboard] [Benchmarking] [Settings]           │
│ 🏠            📊               ⚙️               │
└─────────────────────────────────────────────────┘
```

**Page Routing (No URL changes, just view swap):**
- Dashboard → All projects, create new
- Benchmarking → Select & compare projects
- Settings → Theme, export/import, backup/restore
- Project Details → Click project from dashboard

---

## 📊 Benchmarking Example

### Scenario: You have 4 projects

**Projects:**
1. **AI-Schreibassistent** - Score: 8.7 (Skalieren 🟢)
2. **Email-Marketing** - Score: 6.8 (Ausbauen 🟡)
3. **Lead Magnet** - Score: 5.2 (Beobachten ⚪)
4. **Experiment A** - Score: 3.1 (Einstellen 🔴)

### Benchmarking View

**Step 1: Select Projects**
```
Filter Projects:
[✓] AI-Schreibassistent
[✓] Email-Marketing
[✓] Lead Magnet
[ ] Experiment A

[Vergleichen]
```

**Step 2: Radar Chart**
```
Shows 8-dimensional comparison visually
- AI-Schreibassistent line in cyan
- Email-Marketing line in purple
- Lead Magnet line in gray
```

**Step 3: Comparison Table**
```
| Dimension | AI-Assistent | Email | Lead Magnet | Winner |
|-----------|--------------|-------|-------------|--------|
| Automatisierung | 90% | 65% | 40% | AI ✅ |
| Aufwand | 5h | 12h | 20h | AI ✅ |
| Umsatz | €2500 | €1200 | €300 | AI ✅ |
| Skalierbarkeit | 9/10 | 7/10 | 4/10 | AI ✅ |
| Konkurrenz | 7/10 | 8/10 | 6/10 | Lead ✅ |
| Dev-Potential | 8/10 | 7/10 | 5/10 | AI ✅ |
| Zukunftsfähigkeit | 9/10 | 8/10 | 4/10 | AI ✅ |
| ROI | 240% | 85% | 12% | AI ✅ |
```

**Step 4: Recommendation**
```
🎯 Empfehlungen:
✓ SKALIEREN: AI-Schreibassistent (Höchster Overall Score: 8.7)
  → Maximales Investment, aggressives Growth
  → Beste ROI (240%), beste Skalierbarkeit (9/10)

⚠️ AUSBAUEN: Email-Marketing (Score: 6.8)
  → Optimieren, testen, verbessern
  → Gutes Potenzial, aber höherer Aufwand

❓ BEOBACHTEN: Lead Magnet (Score: 5.2)
  → Monitoring, später entscheiden
  → Niedrige ROI, nur mit Verbesserungen scalable

❌ EINSTELLEN: Experiment A (Score: 3.1)
  → Diese sollten beendet werden
  → Negative ROI, schlechte Performance
```

---

## 💾 Export/Import Examples

### JSON Backup Format
```json
{
  "version": "1.0.0",
  "exportDate": "2026-08-11T21:55:00Z",
  "projectCount": 3,
  "projects": [
    {
      "id": "project_1723400400000_xyz",
      "name": "AI-Schreibassistent",
      "description": "Automatisierte Content-Generierung",
      "createdAt": "2026-08-11T21:40:00Z",
      "updatedAt": "2026-08-11T21:55:00Z",
      "status": "active",
      "tier": "Skalieren",
      "overallScore": 8.7,
      "metrics": {
        "automatisierung": 90,
        "aufwand": 5,
        "umsatz": 2500,
        "skalierbarkeit": 9,
        "konkurrenz": 7,
        "entwicklungspotential": 8,
        "zukunftsfahigkeit": 9,
        "investmentEur": 500,
        "hourlyRateEur": 50,
        "roiPercent": 240
      },
      "todos": [],
      "notes": []
    }
  ]
}
```

### CSV Export Format
```csv
Name,Beschreibung,Status,Tier,Score,Automatisierung,Aufwand,Umsatz,Skalierbarkeit,Konkurrenz,Dev-Potential,Zukunftsfähigkeit,Investment,Stundensatz,ROI
"AI-Schreibassistent","Automatisierte Content-Generierung","active","Skalieren",8.7,90,5,2500,9,7,8,9,500,50,240
"Email-Marketing","Email Automation","active","Ausbauen",6.8,65,12,1200,7,8,7,8,300,50,85
"Lead Magnet","Lead Generation","active","Beobachten",5.2,40,20,300,4,6,5,4,200,50,12
```

---

## ⚙️ Settings Page in Action

### Theme Toggle
```
Before: Dunkler Modus (Dark blue, cyan accents)
Click: "Heller Modus"
After: Heller Modus (Light gray, purple accents)
→ Persists across refreshes
```

### Export Workflow
```
1. Click "JSON Export"
2. Browser downloads: projects_backup_2026-08-11.json
3. File contents visible in text editor or browser
4. Can upload to Google Drive, save locally, share
5. Click "CSV Export"
6. Browser downloads: projects.csv
7. Can open in Excel/Google Sheets
```

### Import Workflow
```
1. Click "Import from JSON"
2. File picker opens
3. Select backup file: projects_backup_2026-08-11.json
4. Validation: "✅ 3 projects, 25KB, 2026-08-11"
5. [Merge] or [Replace] option
6. Confirm
7. "✅ 3 projects imported successfully"
8. Dashboard updates with imported projects
```

### Backup/Restore Workflow
```
1. Click "Create Backup"
2. "✅ Backup created: projects_backup_2026-08-11_21-55.json"
3. Later: Click "Restore from Backup"
4. File picker
5. Select backup file
6. Confirmation: "⚠️ This will replace all current data!"
7. Confirm
8. "✅ Backup restored: 5 projects"
9. Dashboard refreshes with restored data
```

---

## 🎯 Phase 2 Testing Checklist

- [ ] Create 3+ projects with different scores
- [ ] Go to Benchmarking, select 2-3 projects
- [ ] Verify radar chart displays correctly
- [ ] Verify comparison table is accurate
- [ ] Verify winner highlighting works
- [ ] Test JSON export → download file
- [ ] Test JSON import → restore data
- [ ] Test CSV export → open in Excel
- [ ] Test CSV import → load data back
- [ ] Test backup → create timestamped backup
- [ ] Test restore → recover from backup
- [ ] Test theme toggle → verify persistence
- [ ] Test settings statistics → display current data
- [ ] Test delete all → confirm dialog works
- [ ] Test that all data persists after page refresh

---

## 🚀 After Phase 2

**Phase 1 + 2 Combined = Fully Featured MVP:**
- ✅ Create, edit, delete projects
- ✅ Real-time 8D scoring
- ✅ Compare projects (benchmarking)
- ✅ Export/import data (JSON & CSV)
- ✅ Backup & restore database
- ✅ Theme customization
- ✅ Settings & configuration

**Ready for:**
- ✅ Production use
- ✅ User testing & feedback
- ✅ Further optimization
- ✅ Desktop packaging (.exe)

**Potential Phase 3:**
- Cloud sync (Google Drive)
- Mobile app
- Collaborative features
- AI suggestions
- Advanced analytics
- Webhooks & API

---

**Subagent is implementing Phase 2 now!** ⏳

Sit back, relax, and check back in ~30 minutes for the complete Phase 2 implementation. 🎉

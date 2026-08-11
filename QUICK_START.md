# 🚀 Quick Start — Auvion Dashboard Phase 1 Live Testing

## Setup (First Time Only)

```bash
# Terminal öffnen, zum Projekt navigieren
cd C:\Users\isi1s\Desktop\Projekte\auvion-dashboard

# Dependencies sind schon installiert ✅
# Falls nicht:
npm install

# Development starten
npm run dev

# Browser öffnet sich automatisch auf http://localhost:5173
```

## Test Workflow (5 Minuten)

### 1️⃣ Dashboard Laden
- App startet mit **leerer Projektliste**
- Header zeigt "Auvion Dashboard"
- "Neues Projekt" Button ist sichtbar

### 2️⃣ Projekt Erstellen
- Klick **"Neues Projekt"**
- Form öffnet sich:
  - **Name:** "AI-Schreibassistent" (erforderlich)
  - **Beschreibung:** "Automatisierte Content-Generierung"
  - **Investition:** 500 (€)
  - **Stundensatz:** 50 (€/h) — wird auto-gefüllt
- Klick **"Erstellen"**
- Projekt erscheint sofort in der Liste 🎉

### 3️⃣ Projekt Anklicken (Detail View)
- Klick auf die **Projekt-Card**
- Detail-Seite öffnet sich
- Du siehst:
  - Projekt-Name im Header
  - 8 Scoring-Sliders (alle auf Standard-Wert)
  - Todos & Notes Sektion
  - Gesamt-Score (wird berechnet)
  - Tier-Badge

### 4️⃣ Scoring Testen
- **Schiebe die Sliders:**
  - Automatisierung → 90% (hochziehen)
  - Aufwand → 5 (klein halten)
  - Umsatz → 2500 (höher)
  - Skalierbarkeit → 9/10
  - Konkurrenz → 7/10
  - Dev-Potential → 8/10
  - Zukunftsfähigkeit → 9/10

- **Beobachte was passiert:**
  - ✅ Sliders bewegen sich
  - ✅ Gesamt-Score aktualisiert sich LIVE
  - ✅ Tier-Badge ändert sich (sollte "Skalieren" 🟢 sein wenn Score > 8)
  - ✅ Werte werden automatisch gespeichert (kein Save-Button!)

### 5️⃣ Dashboard Zurück
- Klick **"Dashboard"** oder Zurück
- Projekt-Card zeigt **aktualisierte Werte**
- Automatisierungs-Prozentbalken zeigt 90%
- Tier-Badge zeigt "Skalieren" 🟢
- Score zeigt "8.7/10" oder ähnlich

### 6️⃣ Projekt Bearbeiten
- Auf der Dashboard, klick **"Bearbeiten"** Button auf Card
- Detail-Seite öffnet sich wieder
- Ändere ein Wert (z.B. Umsatz auf 5000)
- Speichert sich automatisch
- Zurück zum Dashboard → Wert ist aktualisiert ✅

### 7️⃣ Projekt Löschen
- Auf Dashboard, klick **"Löschen"** Button
- Bestätigungs-Dialog
- Klick **"Ja, Löschen"**
- Projekt verschwindet aus Liste ✅
- Dashboard ist wieder leer

### 8️⃣ Mehrere Projekte Erstellen (Bonus)
- Erstelle 2-3 Projekte mit unterschiedlichen Scores
- Beobachte wie sie im Dashboard als Grid angezeigt werden
- Vergleiche die Tier-Badges

---

## Was sollte funktionieren ✅

| Feature | Status | Zu Testen |
|---------|--------|-----------|
| Neues Projekt erstellen | ✅ | Form öffnet & speichert |
| Projekt in Liste anzeigen | ✅ | Card mit allen Infos sichtbar |
| Projekt Detail öffnen | ✅ | Klick öffnet Detail-View |
| 8 Scoring-Sliders | ✅ | Alle bewegen sich, werte ändern |
| Live Score Berechnung | ✅ | Score aktualisiert sich sofort |
| Tier-Badge Update | ✅ | "Skalieren/Ausbauen/etc" ändert sich |
| Auto-Save | ✅ | Keine Fehlermeldungen beim Speichern |
| Projekt Bearbeiten | ✅ | Änderungen speichern sich |
| Projekt Löschen | ✅ | Projekt verschwindet |
| Responsive Design | ✅ | Sieht gut aus im Browser |

---

## Wenn etwas Nicht Funktioniert 🐛

**Browser Console öffnen:** `F12` → `Console` Tab

**Fehlermeldungen kopieren** und mir sagen.

**Häufige Fehler:**

| Problem | Lösung |
|---------|--------|
| Seite ist blank/weiß | Seite neuladen: `F5` oder `Ctrl+R` |
| "Cannot read property X" | Check Console für Fehler, Report an mich |
| Projekt speichert nicht | Prüfe ob Netzwerk-Request in Network-Tab sichtbar ist |
| Slider funktioniert nicht | Prüfe ob JavaScript enabled ist |
| Styling sieht falsch aus | Cache clearen: `Ctrl+Shift+Delete` |

---

## Debug-Tipps

**localStorage Prüfen (Web):**
```javascript
// In Browser Console:
console.log(JSON.parse(localStorage.getItem('projects')))
```

**React DevTools (Chrome Extension):**
- Installiere: "React Developer Tools"
- Inspect Komponenten live
- Siehe State Changes

---

## Erfolgs-Checklist

Wenn du diese Dinge siehst, **ERFOLGREICH** 🎉:

- [ ] App lädt ohne Fehler
- [ ] Dashboard zeigt leere Liste
- [ ] "Neues Projekt" Button funktioniert
- [ ] Form öffnet sich
- [ ] Projekt wird erstellt
- [ ] Projekt erscheint als Card
- [ ] Card kann geklickt werden
- [ ] Detail-View öffnet sich
- [ ] Scoring-Sliders funktionieren
- [ ] Score aktualisiert sich live
- [ ] Tier-Badge ändert sich
- [ ] Bearbeiten speichert
- [ ] Löschen funktioniert

---

## Next: Phase 2+ (Später)

Nach Phase 1 erfolgreich:
- [ ] Export zu JSON/CSV
- [ ] Import von Backup
- [ ] Benchmarking-View (Vergleiche)
- [ ] Database Backup/Restore
- [ ] Settings Page
- [ ] Electron Packaging

---

**Ready?** Los geht's! 🚀

Starte `npm run dev` und sag mir wenn du bereit bist zum Testen!

# Auvion Dashboard — Quick Start & User Guide

## Installation & Start

### Voraussetzungen
- Node.js 18+ & npm
- Windows 10/11 (Electron) oder beliebiger Browser (Web-Version)

### Setup (First Time)

```bash
cd C:\Users\isi1s\Desktop\Projekte\auvion-dashboard

# Dependencies installieren (nur einmal)
npm install

# Development starten
npm run dev

# App öffnet sich automatisch auf http://localhost:5173
```

### Im Browser
Öffne einfach http://localhost:5173 in Chrome, Firefox oder Edge

---

## Projektmanagement

### Neues Projekt erstellen

1. **"Neues Projekt" Button** klicken
2. **Formular ausfüllen:**
   - **Name** (erforderlich): z.B. "AI-Schreibassistent"
   - **Beschreibung**: Was macht das Projekt?
   - **Einmalige Investition** (€): Startkosten
   - **Stundensatz** (€/h): Für ROI-Berechnung (Standard: 50€)
3. **Erstellen** klicken

### Projekt bearbeiten

1. **Projekt-Card** klicken oder **"Bearbeiten"-Button** nutzen
2. **Projekt-Detail-Seite** öffnet sich
3. **Scoring-Sliders** anpassen (siehe Scoring-System)
4. **Änderungen werden automatisch gespeichert** (kein Save-Button nötig!)

### Projekt löschen

1. **Projekt-Card** → **"Löschen"-Button**
2. **Bestätigung** klicken
3. Projekt & alle zugehörigen Todos/Notes werden gelöscht

---

## Scoring-System (Das Herzstück)

### 8 Dimensionen erklär

**1. Automatisierung (0-100%)**
- Wie viel läuft ohne manuellen Aufwand?
- Beispiel: 90% = fast vollständig automatisiert

**2. Aufwand (h/Monat)**
- Wie viele Stunden arbeitest du monatlich daran?
- System berechnet daraus einen Kostenfaktor

**3. Umsatz (€/Monat)**
- Wie viel € verdienst du monatlich?
- Nutzt Log-Kurve: Erste 500€ zählen mehr als 5000€+

**4. Skalierbarkeit (1-10)**
- Kann das Projekt größer werden?
- 10 = Unendlich skalierbar (z.B. SaaS)
- 1 = Feste Obergrenze (z.B. Einzelne Services)

**5. Konkurrenzintensität (1-10)**
- Wie hart ist der Markt umkämpft?
- 1 = Keine Konkurrenz
- 10 = Hyper-Kompetitiv (viele machen das)

**6. Entwicklungspotential (1-10)**
- Kann man es weiterentwickeln/verbessern?
- 10 = Viele Möglichkeiten
- 1 = Stagniert

**7. Zukunftsfähigkeit (1-10)**
- Ist es in 5 Jahren noch relevant?
- 10 = Sehr zukunftssicher
- 1 = Könnte bald obsolet sein

**8. ROI (%, wird berechnet!)**
- Return on Investment
- Formel: (Umsatz × 12) / (Aufwand × Stundensatz) × 100
- Wird automatisch aus den anderen Werten berechnet

### Tier-System

Basierend auf dem Gesamt-Score:

| Tier | Score | Bedeutung | Aktion |
|------|-------|-----------|--------|
| **Skalieren** 🟢 | 8-10 | Super profitable, wächst schnell | Maximal investieren |
| **Ausbauen** 🟡 | 6-7 | Gut, aber noch nicht perfekt | Optimieren & testen |
| **Beobachten** ⚪ | 4-5 | Mittelmäßig, braucht Arbeit | Monitoring, später Entscheidung |
| **Einstellen** 🔴 | 0-3 | Nicht lohnend | Abbrechen oder massiv umgestalten |

### Gewichtung der Dimensionen

```
Gesamt-Score = (
  Umsatz × 0.20 +
  ROI × 0.15 +
  Skalierbarkeit × 0.15 +
  Automatisierung × 0.10 +
  Entwicklungspotential × 0.10 +
  Zukunftsfähigkeit × 0.10 +
  -Aufwand × 0.10 +           // negativ: höher = schlechter
  -Konkurrenz × 0.10           // negativ: höher = schlechter
) / 10
```

---

## Benchmarking (Projekte vergleichen)

### Vergleichsansicht öffnen

1. **"Benchmarking"** im Menü klicken
2. **2-5 Projekte** zum Vergleichen auswählen
3. **Radar Chart** zeigt visuelle Unterschiede
4. **Tabelle** zeigt detaillierte Werte
5. **Winner-Highlights** zeigen, welches Projekt in jeder Dimension führt

### Was du herausfindest

- Welches Projekt ist am profitabelsten?
- Wo sind die größten Unterschiede?
- Welches braucht am wenigsten Zeit?
- Welches hat das beste Wachstumspotential?

### Empfehlung nutzen

Das System gibt dir eine **Priorisierungs-Empfehlung**:

✅ **Skalieren** — Diese Projekte maximieren und wachsen lassen
⚠️ **Ausbauen** — Diese optimieren und verbessern
❓ **Beobachten** — Diese monitoren, später entscheiden
❌ **Einstellen** — Diese abbrechen oder radikal umgestalten

---

## Todos & Progress

### Todo hinzufügen

1. **Projekt-Detail** öffnen
2. **"Todo hinzufügen"** Button
3. **Titel** eingeben: z.B. "Landing Page bauen"
4. **Enter** oder **"Hinzufügen"** klicken

### Todo abschließen

- **Checkbox** klicken → Todo wird grün gehakt
- Progress-Bar aktualisiert sich automatisch

### Todo löschen

- **Projekt-Detail** → **X-Button** bei dem Todo

### Reihenfolge ändern

- **Drag & Drop**: Todo mit der Maus hochziehen/runterziehen
- Neue Reihenfolge wird automatisch gespeichert

---

## Lessons Learned & Notes

### Note hinzufügen

1. **Projekt-Detail** öffnen
2. **"Note hinzufügen"** Button (am Ende der Seite)
3. **Kategorie** wählen:
   - 📌 **Observation**: Was habe ich gelernt?
   - 💡 **Idee**: Neue Möglichkeiten
   - ⚠️ **Warnung**: Was hat nicht geklappt?
   - 📊 **Daten**: Metriken/Erkenntnisse
4. **Text** eingeben
5. **Speichern**

### Notes organisieren

- Notes werden **chronologisch** angezeigt (neueste oben)
- Durchsuchen nach **Kategorie** möglich
- Wichtige Notes kannst du **pinnen**

---

## Export & Import

### Projekte exportieren

1. **Settings** → **"Daten"**
2. **"Alle Projekte exportieren"** klicken
3. Wähle Format:
   - **JSON**: Vollständige Daten (für Backup)
   - **CSV**: Tabelle (für Excel/Sheets)
4. Datei wird heruntergeladen

### Projekte importieren

1. **Settings** → **"Daten"**
2. **"Aus Datei importieren"** klicken
3. **JSON oder CSV Datei** auswählen
4. **Importieren** klicken
5. Bestätigung: Projekte werden hinzugefügt/aktualisiert

### Backup erstellen

1. **Settings** → **"Daten"**
2. **"Datenbank-Backup"** klicken
3. Speichere die JSON-Datei sicher

### Backup wiederherstellen

1. **Settings** → **"Daten"**
2. **"Aus Backup wiederherstellen"** klicken
3. Wähle die **Backup-Datei**
4. ⚠️ **Warnung**: Alle aktuellen Daten werden überschrieben!
5. **Fortfahren** bestätigen

---

## Settings

### Theme

- **Dunkler Modus** (Standard): Schont die Augen, modern
- **Heller Modus**: Optional (noch nicht implementiert)

### Stundensatz

- **Global ändern**: Settings → "Stundensatz"
- Wird für **ROI-Berechnung** aller neuen Projekte genutzt
- Alte Projekte behalten ihren pro-Projekt-Stundensatz

### Datenbank

- **Backup**: Speichere alle Daten als JSON
- **Wiederherstellen**: Lade ein Backup
- **Löschen**: Achtung! Löscht ALLES (nicht rückgängig zu machen)

---

## Tipps & Tricks

### 💡 Scoring-Tipps

- **Sei ehrlich**: Scoring funktioniert nur, wenn du realistische Werte eingibst
- **Vergleich nutzen**: Benchmarking zeigt dir, welche Projekte wirklich stark sind
- **Regelmäßig updaten**: Jede Woche die Zahlen aktualisieren (besonders Umsatz & Aufwand)
- **A/B testen**: Erstelle zwei Versionen eines Projekts und score sie unterschiedlich

### 🎯 Projekt-Management

- **Tiers nutzen**: "Skalieren"-Projekte = 80% deiner Zeit, Rest für Experimente
- **Portfoliobalance**: Mix aus stabilen (Beobachten) und wachsenden (Skalieren) Projekten
- **Schnell killen**: Projekte mit Score < 3 sollten ASAP beendet werden
- **Experimentieren**: Nutze "Einstellen"-Projekte zum Testen neuer Ideen (mit kleinem Budget)

### 📊 Datennutzung

- **Monatliche Auswertung**: Exportiere als CSV, analysiere in Excel/Sheets
- **Trend-Tracking**: Beobachte, wie sich Scores über Zeit entwickeln
- **Konkurrenz-Analyse**: Score "Konkurrenzintensität" hilft bei Marktentscheidungen

---

## Keyboard Shortcuts

| Shortcut | Aktion |
|----------|--------|
| `Ctrl+N` | Neues Projekt (kommende Version) |
| `Ctrl+E` | Aktuelles Projekt exportieren (kommende Version) |
| `Tab` | Zwischen Feldern navigieren |
| `Enter` | Speichern / Bestätigen |
| `Esc` | Abbrechen / Modal schließen |

---

## Häufig gestellte Fragen

**F: Kann ich meine Daten sichern?**
A: Ja! Settings → "Daten" → "Datenbank-Backup". Speichere die JSON-Datei irgendwo sicher (Google Drive, Dropbox).

**F: Kann ich die App mit meinem Team teilen?**
A: Aktuell nein (Single-User). Cloud-Sync kommt in Phase 3.

**F: Wie oft sollte ich Scores updaten?**
A: Mindestens wöchentlich, besonders Umsatz, Aufwand und Automatisierung.

**F: Was bedeutet ein ROI von 240%?**
A: Du verdienst das 2,4x von dem, was es dich kostet! Großartig!

**F: Kann ich alte Projekte löschen?**
A: Ja, aber Backup vorher! Gelöschte Projekte sind weg.

**F: Funktioniert die App offline?**
A: Ja! Alles läuft lokal. Keine Internet-Verbindung nötig.

---

**Version:** 1.0.0-alpha
**Letzte Aktualisierung:** 2026-08-11

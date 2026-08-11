## Auvion Dashboard — Design & UX Vision

### 🎨 Visual Design
- **Theme:** Dark-mode first (deep space blue #0f172a with neon accents)
- **Glass-morphism:** Frosted glass cards with subtle backdrop blur
- **Color Palette:**
  - Primary: Neon Cyan (#00d9ff)
  - Accent: Purple (#9d4edd)
  - Success: Lime (#00ff41)
  - Warning: Amber (#ffa500)
  - Error: Red (#ff006e)
- **Typography:** Inter (clean, modern) for UI, JetBrains Mono for code snippets
- **Spacing:** 8px grid system (TailwindCSS default)

### 📱 Layout Architecture

#### Main Navigation
- Left sidebar (collapsible)
- Quick-links to Dashboard, Projects, Analytics, Settings
- Current project indicator

#### Dashboard (Home Page)
- **Top Row:** Key metrics cards
  - Total Projects
  - Avg Automation Score
  - Total Monthly Revenue (€)
  - Highest ROI Project
  
- **Main Grid:** 
  - Leaderboard (projects ranked by overall_score)
  - Quick actions: New Project, Import Data
  
- **Bottom Row:** 
  - Recently Updated Projects
  - Performance Trends (chart)

#### Projects Page
- **Grid View** (default): Project cards in responsive grid (3 columns on desktop, 1 on mobile)
- **List View** (toggle): Sortable table with all metrics visible
- **Filters:** Status (active/paused/archived), Tags, Score range
- **Bulk Actions:** Archive multiple, export selected

#### Project Detail Page
- **Hero Section:** Project name, status badge, last updated
- **3-Column Layout:**
  
  **Left Column (40%):** Scoring Dashboard
  - 8 metric sliders (automation, effort, revenue, scalability, competition, dev-potential, future, ROI)
  - Real-time overall_score calculation
  - Visual: Radar chart or 8-pointed star visualization
  
  **Center Column (40%):** Todos & Progress
  - Checklist of steps
  - Drag-to-reorder
  - Quick-add new todo
  - Progress bar
  
  **Right Column (20%):** Metadata & Actions
  - Created/Updated dates
  - Tags editor
  - Export button
  - Archive/Delete options
  - Notes count
  
- **Bottom Section:** Notes/Lessons Learned
  - Timeline of observations, lessons, ideas
  - Categories: Observation, Lesson, Bug, Idea
  - Add note form with markdown support

#### Benchmarking View
- **Comparison Mode:** Select 2-5 projects
- **Radar Chart:** All 8 dimensions overlaid for visual comparison
- **Table:** Detailed comparison with winner highlights
- **Export:** Side-by-side PDF report

#### Settings Page
- Theme toggle
- Default scoring weights (if weighted scoring later)
- Database backup/restore
- Export all data (JSON, CSV)
- About & Version

### 🎯 Key Interactions

**Project Card Hover:** Scales slightly, shows quick-edit buttons (Edit, Duplicate, Archive)

**Score Slider:** Updates in real-time, shows € impact based on revenue+effort

**Todo Drag:** Visual feedback (highlight drop zone)

**Export:** One-click JSON/CSV download

### 🔄 Data Flow
```
User Input (Form) 
  → TypeScript type validation 
  → SQLite upsert 
  → React state update 
  → Component re-render
```

### 📊 Performance Considerations
- Virtual scrolling for large project lists
- Memoized components to avoid unnecessary renders
- Lazy-loaded project details
- IndexedDB caching (optional, for offline mode)

### ♿ Accessibility
- ARIA labels on all interactive elements
- Keyboard navigation (Tab, Enter, Delete)
- Focus indicators (bright outline)
- Color contrast ≥ 4.5:1 WCAG AA

### 🚀 Future Enhancements (v2+)
- Collaborative editing (multiple users)
- Cloud sync (Google Drive, Dropbox)
- AI suggestions ("This project looks like it needs more automation")
- Webhooks for external tool integration
- API for third-party dashboards

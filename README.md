# MindQuest

**Think Better. Feel Better. Respond Better.**

MindQuest is a unified, offline-friendly web platform that integrates four independently developed interactive games and the MindQuest Wellness Companion into a single dashboard experience—**without modifying any original game files**.

---

## Included Games & Activities

| Activity | Category | Location | Storage Key |
| --- | --- | --- | --- |
| **Pathkeeper** | Spatial Memory | `Games/Pathkeeper/index.html` | `mindquest_sessions_v1`, `mindquest_personal_bests_v1` |
| **Scene Shift** | Visual Memory | `Games/Scene Shift/index.html` | `mindquest_sessions_v1` |
| **Signal Search** | Selective Attention | `Games/Signal Search/index.html` | `mindquest_sessions_v1` |
| **Real Life Mode** | Reflection (Unscored) | `Games/Real Life Mode/index.html` | `mindquest_real_life_sessions_v1` |
| **Wellness Companion** | Daily Missions, Journal & AI Guide | `MindQuest (14).html` | `mindquest.v1`, `mqm.v1` |

---

## Project Structure

```text
MindQuest/
├── index.html                  # Central MindQuest entry point & dashboard
├── README.md                   # Documentation
├── css/
│   ├── global.css              # Design tokens, dark/light themes, base reset
│   ├── components.css          # Navbar, buttons, pills, player shell, modal, toast
│   └── dashboard.css           # Hero, game cards, progress view, responsive rules
├── js/
│   ├── game-registry.js        # Central registry for all games & companion app
│   ├── progress.js             # Unified read-only localStorage aggregator & exporter
│   ├── navigation.js           # Hash-based SPA router (#/, #/games/<slug>, #/progress, #/companion)
│   └── main.js                 # App controller (dashboard, player shell, progress, theme)
├── Games/                      # Original games preserved unchanged
│   ├── Pathkeeper/
│   ├── Real Life Mode/
│   ├── Scene Shift/
│   └── Signal Search/
├── MindQuest (14).html         # Original companion app preserved unchanged
├── files (1)/                  # Optional Node proxy server (server.js) for AI guide
├── env-example.txt             # Example environment variables for server.js
└── *.zip                       # Original backup archives preserved unchanged
```

---

## How to Run Locally

Because the games use **ES Modules** (`<script type="module">`), open the project through a local HTTP server rather than double-clicking `index.html`.

### Option 1: Python (built-in)
```bash
cd MindQuest
python -m http.server 8080
```
Open: `http://localhost:8080`

### Option 2: Node.js (`npx serve`)
```bash
cd MindQuest
npx serve -l 8080
```
Open: `http://localhost:8080`

### Optional: AI Emotional Guide Backend (Companion App)
The Wellness Companion's optional `/api/understand` endpoint is handled by `files (1)/server.js`:
1. Copy `env-example.txt` to `.env` inside `files (1)/` and add your `GEMINI_API_KEY`.
2. Run `node "files (1)/server.js"` (Node 18+, no installs required).

---

## Running Existing Game Tests

Each game ships with Node unit tests that can be run directly:

```bash
node --test "Games/Pathkeeper/tests/pathkeeper.test.js"
node --test "Games/Scene Shift/tests/gameDataManager.test.mjs" "Games/Scene Shift/tests/sceneShiftEngine.test.mjs"
node --test "Games/Signal Search/tests/signalSearch.test.mjs"
```

---

## Features

- **Unified Dashboard** — Filter activities by Memory, Attention, or Reflection, with live session stats.
- **Integrated Game Player** — Every game launches inside the MindQuest player shell with:
  - Back to Dashboard navigation
  - Reusable Instructions modal
  - Quick Restart button
  - Fullscreen toggle
- **Shared Local Progress** — Aggregates scores, accuracy, completion time, personal bests, and Real Life Mode reflections across existing `localStorage` schemas without altering them. Includes JSON export and safe history reset.
- **Responsive Design** — Adapts cleanly to desktop, laptop, tablet, and mobile viewports.
- **Light & Dark Themes** — Toggleable from the top header bar and persisted locally.
- **GitHub Pages Compatible** — Uses hash-based routing (`#/`) and relative paths with zero build steps.

---

## Adding a New Game

1. Place the new game folder inside `Games/<NewGame>/`.
2. Add an entry to `MINDQUEST_GAMES` in `js/game-registry.js` with `slug`, `gameId`, `entryUrl`, `category`, `skills`, `shortDescription`, and `instructions`.
3. It will automatically appear on the dashboard, in the filter bar, in the player shell, and on the Progress page.

---

## Disclaimer

All data is stored locally in your browser's `localStorage`. MindQuest scores track personal practice and participation only—they are not clinical assessments or scientific proof of cognitive improvement.

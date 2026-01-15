# Support Rotation Scheduler

Generates a weekly support rota for a 4-person team (Steven, Simon, Christiaan, Manrich), accounting for alternating off Fridays.

## Web App (TypeScript + React SPA)

A static calendar UI built with React, react-big-calendar, and Chart.js that visualizes the rotation and fairness metrics.

### Features

- **Interactive Calendar**: Uses react-big-calendar for a professional month view with color-coded engineer assignments
- **Visual Analytics**: Chart.js bar and doughnut charts for fairness metrics
- **Inputs**: Configure start Monday, starting engineer, first-week off Friday flag, and number of weeks
- **Fairness Metrics**:
  - Total weeks per engineer (bar chart)
  - Off-Friday coverage distribution (doughnut chart)
  - Average and minimum rotation gaps (table)
- **Off-Friday Indicator**: Events on off-Friday weeks show a red border

### Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

### Build static site (for GitHub Pages)

This builds to the `docs/` folder so Pages can serve from `main/docs`.

```bash
npm run build
```

### GitHub Pages setup

**Option 1: Automated with GitHub Actions (Recommended)**

- In repository Settings → Pages, set Source = "GitHub Actions"
- Push your code to the `main` branch
- The workflow in `.github/workflows/deploy.yml` will automatically build and deploy
- Site will be available at `https://<username>.github.io/<repository-name>/`

**Option 2: Manual deployment**

- In repository Settings → Pages, set Source = Deploy from a branch, Branch = `main` and Folder = `/docs`
- Run `npm run build` locally
- Commit and push `docs/` artifacts from the build

### Tech Stack

- React 18 + TypeScript
- Vite (build tool)
- react-big-calendar (calendar component)
- Chart.js + react-chartjs-2 (data visualizations)
- date-fns (date utilities)

> The CLI script remains available for quick console schedules, while the SPA provides an interactive calendar view with visual analytics.

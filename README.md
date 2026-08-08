<div align="center">

# 🥗 Nutrition & Expense Tracker

**A free, open-source, installable PWA for tracking what you eat and what it costs you.**

Log a meal in under 10 seconds. See today's calories, protein, and spending at a glance. Own your data — it lives on your device by default, with optional sync to a Google Sheet you control.

**Live app:** [Anandpiyush21.github.io/nutrition-expense-tracker](https://Anandpiyush21.github.io/nutrition-expense-tracker/) _(live once the repo is pushed and Pages is enabled — see [Deployment](#deployment))_

[Features](#features) · [Tech Stack](#tech-stack) · [Getting Started](#getting-started) · [Deployment](#deployment) · [Roadmap](#roadmap) · [Contributing](#contributing)

</div>

---

## Screenshots

> _Add screenshots/GIFs of the Dashboard, Quick Add, Analytics, and Calendar here before publishing._

| Dashboard | Quick Add | Analytics |
|---|---|---|
| _placeholder_ | _placeholder_ | _placeholder_ |

## Architecture diagram

> _See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full write-up. A visual diagram is a good addition here once the repo has a logo/brand kit._

---

## Features

- **Quick Add** — log a whole meal in a handful of taps. Smart, time-of-day-aware food suggestions ranked by what you actually eat.
- **Dashboard** — today's calories, protein, carbs, fiber, spend, and meal count, with goal-progress rings, a 7-day trend chart, and a recent-meals timeline.
- **Food database** — full CRUD, search, favorites, categories, custom foods, and a 20-item realistic sample database to start from.
- **Analytics** — nutrient trends, spending trends, calories-by-meal breakdown, top foods, category frequency, a GitHub-style activity heatmap, streaks, and a consistency score.
- **Expenses** — daily/weekly/monthly/yearly spend, category breakdown, most expensive foods, cheapest-per-gram-of-protein ranking, and a monthly budget forecast.
- **Goals** — editable daily/monthly targets (calories, protein, carbs, fat, fiber, water, budget) plus fully custom goals with automatic progress tracking.
- **Calendar** — month grid with per-day calorie intensity, drill into any day to edit, duplicate, or copy entries forward to today.
- **Backup & restore** — export everything to a JSON file, validate and restore it later, or reset and start fresh.
- **Import meals from JSON** — paste or upload a structured JSON list of foods/quantities (e.g. from an AI chat's text output) and log several meals at once, with a match-and-preview step before anything saves.
- **Installable PWA** — works fully offline (IndexedDB-backed), installable to your home screen, dark mode by default.
- **Optional Google Sheets sync** — bring your own spreadsheet as a free cloud backend; see [google-apps-script/README.md](google-apps-script/README.md).

## Tech stack

| Layer | Choice |
|---|---|
| Framework | React 19 + TypeScript + Vite |
| Styling | Tailwind CSS v4 |
| Routing | React Router |
| Server state | TanStack Query |
| Forms & validation | React Hook Form + Zod |
| UI primitives | Radix UI (headless) + a small in-repo component library |
| Charts | Recharts |
| Animation | Framer Motion (`LazyMotion`, code-split) |
| Local storage | IndexedDB (via `idb`) |
| Optional cloud backend | Google Apps Script + Google Sheets |
| PWA | `vite-plugin-pwa` (Workbox) |

The storage layer is abstracted behind a single `StorageProvider` interface — the UI never talks to IndexedDB or Google Sheets directly, so a new backend can be added without touching a single component. See [docs/STORAGE_PROVIDERS.md](docs/STORAGE_PROVIDERS.md).

## Getting started

### Prerequisites

- Node.js 20+
- npm

### Install & run

```bash
git clone https://github.com/Anandpiyush21/nutrition-expense-tracker.git
cd nutrition-expense-tracker
npm install
npm run dev
```

Open the printed local URL. That's it — the app runs fully offline on IndexedDB, no backend or account required.

### Try it with sample data

On the Food Database screen (or during onboarding), choose **Load sample foods** to populate 20 common foods with realistic nutrition facts, then log a few meals from **Add Meal** to see the Dashboard and Analytics come alive.

### Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production (`dist/`) |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run oxlint |

## Optional: Google Sheets sync

By default, all data stays on your device in IndexedDB. If you want a free cloud backend you fully own:

1. Follow [google-apps-script/README.md](google-apps-script/README.md) to deploy the included Apps Script backend to a Google Sheet.
2. Copy `.env.example` to `.env` and fill in `VITE_GOOGLE_SHEETS_WEB_APP_URL` (and optionally `VITE_GOOGLE_SHEETS_API_TOKEN`).
3. In the app, go to **Settings** and switch the storage provider to Google Sheets.

See [docs/STORAGE_PROVIDERS.md](docs/STORAGE_PROVIDERS.md) for how syncing works (writes go to IndexedDB first, then queue to Sheets in the background).

## Deployment

Deploys as a static site anywhere — GitHub Pages, Netlify, Vercel, Cloudflare Pages. This repo is pre-configured to auto-deploy to **GitHub Pages** at `https://Anandpiyush21.github.io/nutrition-expense-tracker/` via GitHub Actions on every push to `main` (just enable Pages → Source: GitHub Actions in the repo settings once it's pushed). See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the full details, including how a GitHub Pages-specific SPA-routing gap is handled.

## Folder structure

```
src/
  app/            App-level composition
  components/     Generic reusable UI (Button, Card, Dialog, ...)
  features/       Feature-first modules (foods, meals, dashboard, analytics, ...)
  hooks/          Cross-feature hooks
  layouts/        App shell, navigation layout
  lib/            Framework glue (query client, utils)
  providers/      Theme, toast, and other app-wide providers
  routes/         Route definitions, lazy-loaded pages
  storage/        StorageProvider interface + IndexedDB/LocalStorage/Google Sheets implementations
  types/          Shared domain types
google-apps-script/  Optional Google Sheets backend (plain .gs files)
docs/                Architecture, data flow, deployment, and roadmap docs
```

Full breakdown in [docs/DEVELOPER_GUIDE.md](docs/DEVELOPER_GUIDE.md).

## Roadmap

This is v1. Auth, multi-device cloud sync, barcode scanning, AI meal recognition, wearable integration, and more are designed for as extension points but intentionally **not** implemented yet. See [docs/ROADMAP.md](docs/ROADMAP.md) for what's planned and where each extension point already lives in the code.

## FAQ

**Do I need a Google account to use this?** No. The app is fully functional offline-first on IndexedDB. Google Sheets sync is optional.

**Is my data private?** With the default IndexedDB storage, your data never leaves your device. With Google Sheets sync, it lives in a spreadsheet in your own Google Drive — see the security notes in [google-apps-script/README.md](google-apps-script/README.md).

**Can I use my own currency / units?** Yes — set them per-food (price + currency) and in your profile goals. Full unit-system preferences are on the roadmap.

**Why don't I see a Recipes tab?** The storage layer and backend fully support recipes (`getRecipes`/`saveRecipe`/`deleteRecipe`), but the recipe-builder UI itself isn't built yet — it's a natural next feature. See [docs/ROADMAP.md](docs/ROADMAP.md).

## Troubleshooting

- **Blank page after `npm run build && npm run preview`**: make sure you're serving from the repo root so `/manifest.webmanifest` and the service worker resolve correctly.
- **Google Sheets requests failing**: double check the Web App is deployed with access appropriate for your use case, and that `VITE_GOOGLE_SHEETS_WEB_APP_URL` in `.env` matches the deployed `/exec` URL exactly. See [google-apps-script/README.md](google-apps-script/README.md#security-recommendations).
- **Stale UI after a deploy**: the service worker auto-updates (`registerType: 'autoUpdate'`), but a hard refresh clears any doubt.

## Contributing

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for setup, coding conventions, and how to submit a PR. Please also read the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE) — do whatever you like with this, attribution appreciated but not required.

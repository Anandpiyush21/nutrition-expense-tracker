# Developer guide

## Setup

```bash
npm install
npm run dev
```

Requires Node 20+. No environment variables, accounts, or backend are required to run and develop the app — everything works against IndexedDB out of the box.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | `tsc -b` (typecheck) then `vite build` — fails the build on type errors |
| `npm run preview` | Serves the production `dist/` build locally, including the real service worker (the dev server does not register one) |
| `npm run lint` | oxlint |

## Folder structure and conventions

```
src/
  components/ui/     Generic, feature-agnostic components (Button, Card, Dialog, Sheet, Toast, ...).
                      Barrel-exported from components/ui/index.ts.
  components/layout/  App-shell-level components (BottomNav, ComingSoon).
  layouts/            Route layout components (AppShell wraps every page with nav + page transitions).
  providers/           App-wide React context providers (Theme, Toast) — not feature-specific state.
  storage/             The StorageProvider interface and every backend implementation. See STORAGE_PROVIDERS.md.
  routes/              Router configuration. Every page is lazy-loaded here.
  types/domain.ts       Canonical shared domain types (Food, MealLog, UserProfile, ...) — provider-agnostic.
  lib/                  Framework glue: the React Query client, the `cn()` class-merge helper.
  features/<name>/
    components/         Feature-specific UI, not reused elsewhere.
    hooks/               React Query hooks + any feature-local hooks (e.g. useFoodSearch).
    services/            Pure functions: business logic with no React, no I/O. Fully unit-testable.
    types/                Feature-local types (e.g. zod form schemas) that don't belong in the shared domain.
    pages/                The route-level component(s) assembled from the above.
```

**Rule of thumb:** if a function doesn't need React or a browser API, it belongs in a feature's `services/`, not inline in a component or hook. This is where most of the app's actual logic lives (e.g. `features/analytics/services/analyticsService.ts`, `features/expenses/services/expenseService.ts`) and it's why that logic is straightforward to unit test.

## State management

- **Server/persisted state** (foods, meal logs, goals, profile): TanStack Query, with `StorageProvider` calls as query/mutation functions. See `docs/DATA_FLOW.md`.
- **UI state** (open/closed sheets, form drafts, selected date): local `useState`, not lifted further than it needs to be.
- **App-wide state** (theme, toasts): a small dedicated Context provider per concern (`ThemeProvider`, `AppToastProvider`) — deliberately not a single global store, since the app doesn't have enough cross-cutting state to justify one.

## Adding a new feature

1. Create `src/features/<name>/` with `components/`, `hooks/`, `services/`, `types/`, `pages/` as needed (skip any that don't apply).
2. Add domain types to `src/types/domain.ts` if the feature introduces new persisted data — and extend `StorageProvider` + every implementation if so (see `docs/STORAGE_PROVIDERS.md`).
3. Add a lazy-loaded route in `src/routes/router.tsx`.
4. Reuse `src/components/ui/*` wherever a generic primitive fits; only build feature-specific components for things that are actually feature-specific.

## Testing

The project is structured to be testable (pure `services/` functions, hooks separated from components) but a test runner isn't wired up yet — Vitest + React Testing Library are the recommended choice (already implied by the architecture) and are a good first contribution. See `docs/ROADMAP.md`.

## Code style

- Strict TypeScript, no `any` outside genuinely dynamic boundaries (e.g. decoding an unknown JSON cell from a spreadsheet).
- No comments explaining *what* code does — only *why*, when the reason isn't obvious from the code itself.
- Prefer composing existing `components/ui/*` primitives over introducing new one-off UI patterns.

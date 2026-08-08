# Architecture — Personal Nutrition & Expense Tracker

Status: **Implemented.** This document was written as the Step 1 design and the codebase now matches it, with two evolutions worth noting: (1) Goals split into two layers — core daily/monthly targets live on `UserProfile.goals`, while ad-hoc/custom goals use the `Goal[]` entity described here; (2) `Recipes` has a full storage/backend implementation but no builder UI yet (tracked in `docs/ROADMAP.md`). See `docs/DATA_FLOW.md` for how a write actually moves through the layers below, and `docs/DEVELOPER_GUIDE.md` for day-to-day folder/convention orientation.

## 1. Guiding principles

1. **Storage-agnostic core.** The UI and business logic never talk to Google Sheets, IndexedDB, or LocalStorage directly — only to a `StorageProvider` interface. Swapping providers must never touch a component.
2. **Offline-first.** IndexedDB is the source of truth on-device. Google Sheets (when configured) is a sync target, not a blocking dependency. The app must be fully usable with zero network.
3. **Feature-first folders.** Code is organized by domain (`features/foods`, `features/meals`, …), not by technical layer. Each feature owns its components, hooks, services, types, and tests.
4. **Extension points, not speculative code.** Things explicitly deferred (auth, AI vision, barcode, wearables) get a typed interface and a mock implementation now, and nothing more.
5. **Small number of taps.** Every product decision in the logging flow is evaluated against "does this reduce taps to log a meal."

## 2. Data model (provider-agnostic)

```
UserProfile
  id, name, units(metric|imperial), heightCm, weightKg, targetWeightKg,
  age, gender, activityLevel, theme(dark|light|system),
  goals: { calories, protein, carbs, fat, fiber, water, budgetMonthly },
  mealTimes: { breakfast, lunch, snack, dinner, lateNight, ...custom },
  createdAt, onboardedAt

Food
  id, name, category, brand?, tags[], favorite,
  servingSize: { amount, unit(g|ml|piece|serving) },
  nutrition: { calories, protein, carbs, fat, fiber, sugar, sodium } // per serving
  price?: { amount, currency },
  notes?, imageUrl?, barcode?, mealSuggestions[](breakfast|lunch|...),
  archived, createdAt, updatedAt

Recipe  (extends Food conceptually, composed of Foods)
  id, name, servings, ingredients: [{ foodId, quantity, unit }],
  computed: { nutrition (derived), costPerServing (derived) }
  // computed fields are derived at read time by RecipeService, not stored

MealLog
  id, date(YYYY-MM-DD), time, meal(breakfast|lunch|snack|dinner|lateNight|custom),
  foodId, foodNameSnapshot, quantity: { amount, unit },
  nutritionSnapshot: { calories, protein, carbs, fat, fiber, sugar, sodium }, // frozen at log time
  costSnapshot?, notes?, photoUrl?, mood?, createdAt
  // Logs are append-only and store a nutrition/cost snapshot so editing a Food later
  // never rewrites history — matches "never overwrite logs" requirement.

DailySummary (derived/cached, rebuildable from MealLog at any time)
  date, totals: { calories, protein, carbs, fat, fiber, sugar, sodium, cost },
  goalProgress: { caloriesPct, proteinPct, ... }, mealCount

Goal
  id, type(calories|protein|carbs|fat|fiber|water|budget|weight|custom),
  target, period(daily|weekly|monthly), startDate, active
```

Rationale: `MealLog` snapshots nutrition/cost instead of joining live against `Food` at read time. This satisfies "never overwrite logs, always append" and keeps historical analytics accurate even after a user edits a food's macros later.

## 3. Storage abstraction

```ts
interface StorageProvider {
  // foods
  getFoods(): Promise<Food[]>
  saveFood(food: Food): Promise<Food>
  deleteFood(id: string): Promise<void>
  // recipes
  getRecipes(): Promise<Recipe[]>
  saveRecipe(recipe: Recipe): Promise<Recipe>
  deleteRecipe(id: string): Promise<void>
  // meal logs (append-only; delete is a soft/tombstone op)
  getMealLogs(range?: DateRange): Promise<MealLog[]>
  saveMealLog(log: MealLog): Promise<MealLog>
  deleteMealLog(id: string): Promise<void>
  // summaries
  getDailySummaries(range?: DateRange): Promise<DailySummary[]>
  saveDailySummary(summary: DailySummary): Promise<void>
  // profile & goals
  getProfile(): Promise<UserProfile | null>
  saveProfile(profile: UserProfile): Promise<UserProfile>
  getGoals(): Promise<Goal[]>
  saveGoal(goal: Goal): Promise<Goal>
  deleteGoal(id: string): Promise<void>
  // bulk
  importData(payload: ExportPayload): Promise<void>
  exportData(): Promise<ExportPayload>
}
```

Implementations, in priority order:

- **`IndexedDbProvider`** — the default and always-on local cache. Every write goes here first (optimistic).
- **`GoogleSheetsProvider`** — optional remote sync, talks to the Apps Script Web App over HTTPS. Used by a background `SyncService` that reconciles queued local writes against the sheet.
- **`LocalStorageProvider`** — lightweight fallback for settings/profile only (small, synchronous-feeling data); not used for bulk food/log data.

A `StorageRegistry` (in `src/storage/`) picks the active provider from user settings and exposes a single `useStorage()` hook. `SyncService` wraps `IndexedDbProvider` + `GoogleSheetsProvider` behind the same interface when cloud sync is enabled, so from the UI's perspective there is always exactly one `StorageProvider` in play.

## 4. State management

- **Server/persisted state** → React Query, with `StorageProvider` calls as query/mutation functions. Query keys namespaced per feature (`['foods']`, `['mealLogs', date]`). Optimistic updates on mutations (add/edit/delete food, log meal).
- **UI state** (modals, active tab, form drafts) → local `useState`/`useReducer` per component; no global store needed.
- **App-wide state** that's small and cross-cutting (theme, active user profile, onboarding status) → a single lightweight `AppStateProvider` (React Context + `useReducer`), not Redux/Zustand — the app doesn't need more than that.

## 5. Folder structure (preview — finalized in Step 2)

```
src/
  app/            # App shell, providers, router mounting
  components/     # Generic reusable UI (Button, Card, Modal, Toast, ...)
  features/
    onboarding/
    dashboard/
    foods/
    recipes/
    meals/          # quick-add logging
    analytics/
    expenses/
    calendar/
    goals/
    profile/
    settings/
    ai/             # AI-ready interfaces + mock implementation
  hooks/          # cross-feature hooks (useStorage, useTheme, useNetworkStatus)
  layouts/        # BottomNav shell, page layouts
  lib/            # framework glue (react-query client, zod schemas)
  providers/      # AppStateProvider, ThemeProvider, ToastProvider
  routes/         # route definitions, lazy-loaded pages
  services/       # FoodService, MealService, ExpenseService, AnalyticsService, ...
  storage/        # StorageProvider interface + IndexedDb/GoogleSheets/LocalStorage impls
  types/          # shared domain types (Food, MealLog, ...)
  utils/          # pure helpers (date, unit conversion, formatting)
  styles/
  assets/
```

## 6. AI-ready extension point

**Status: designed, not yet implemented** (unlike the rest of this document — see the banner at the top). The interface below is the intended shape; no code under `src/features/ai/` exists yet. See `docs/ROADMAP.md`.

```ts
interface AiMealAnalyzer {
  analyzeMeal(image: Blob | string): Promise<AiMealAnalysisResult>
}
// AiMealAnalysisResult: { detectedFoods: {name, confidence, estimatedQuantity}[], rawResponseId }
```

The idea: a `MockAiMealAnalyzer` would be the only implementation in v1, returning deterministic structured mock data, so swapping in a real vision model (OpenAI/Claude/Gemini) later means implementing this one interface in one new file with no other code changes.

**What ships today instead:** a manual structured-JSON meal importer (Settings → Backup & Data → "Import meals from JSON") that covers the *consuming* half of this — paste or upload a JSON array of `{ food, quantity, meal, calories?, protein?, ... }` entries (e.g. hand-written, or pasted from any AI chat's text output) and it matches against your food database or logs standalone entries using inline nutrition figures, with a preview before anything saves. See `src/features/settings/services/mealImportService.ts`. What's still missing is the *producing* half — an actual vision/AI call that generates that JSON from a photo or description in the first place.

## 7. Google Sheets contract (implemented in Step 13)

Three sheets, normalized, append-only where noted:

- **FoodDatabase** — one row per Food (mutable in place).
- **MealLogs** — one row per MealLog (append-only; edits write a new row + tombstone flag on the old one, deletes set a `deleted` flag rather than removing the row).
- **DailySummary** — one row per date, upserted by date key, rebuildable at any time by replaying `MealLogs`.

Apps Script exposes a single Web App with `GET`/`POST` actions (`?action=getFoods`, `POST {action: 'saveMealLog', ...}`), validated server-side, since Apps Script Web Apps only get one URL.

## 8. Routing / navigation

React Router, lazy-loaded route modules per feature. Bottom nav (mobile) / sidebar (desktop, same route tree) for: Dashboard, Add Meal, Analytics, Calendar, Settings. Profile and Food Database reachable from Settings and from the Add Meal search.

## 9. PWA & offline

`vite-plugin-pwa` in `generateSW` mode: precaches the built app shell (JS/CSS/HTML/icons) and adds a `navigateFallback` so client-side routes resolve offline, plus a `NetworkFirst` runtime-caching rule for Google Apps Script API calls. Data itself never goes through the service worker cache — it's always read from/written to IndexedDB directly by `StorageProvider`; the service worker's job is strictly "make the app shell load with no network," not "cache API responses as the source of truth." All mutations queue locally and sync when back online (handled by `SyncService`, independent of the service worker).

## 10. What's explicitly deferred (interfaces only, no implementation)

Auth, cloud multi-device sync beyond the single Google Sheet, barcode scanning, wearable/Health Connect/Google Fit/Apple Health integration, push notifications, voice logging, meal/recipe recommendations, and a recipe-builder UI (the storage/backend layer for recipes is implemented; only the UI is deferred). See `docs/ROADMAP.md` for the extension point each of these hooks into.

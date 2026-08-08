# Data flow

How a piece of data actually moves through the app, end to end.

## Reading data (e.g. the Dashboard loading today's totals)

```
Component (DashboardPage)
  → useDashboardData() (features/dashboard/hooks)
    → useMealLogs({ from, to }) (features/meals/hooks) — a React Query useQuery
      → useStorage() (storage/StorageContext) → the active StorageProvider
        → storage.getMealLogs(range)
          → IndexedDbProvider: reads the `mealLogs` object store, filters by date + non-deleted
          (or, if Google Sheets sync is active) → SyncService.getMealLogs → same IndexedDbProvider read — reads are always local, never wait on the network
  ← raw MealLog[] flows back up
  → dashboardService.totalsForLogs() / bucketByDay() (pure functions, no I/O) compute the derived view model
  → component renders StatCard / ProgressRing / charts from that view model
```

React Query owns caching/staleness here — `queryKey: ['mealLogs', from, to]` means switching the Analytics date range or navigating between pages that need overlapping ranges reuses the cache instead of re-reading IndexedDB.

## Writing data (e.g. logging a meal from Quick Add)

```
User taps "Done — Log breakfast"
  → QuickAddPage builds a MealLog via mealService.buildMealLog() (pure function: scales nutrition/cost to the logged quantity, freezes them into nutritionSnapshot/costSnapshot)
  → useSaveMealLog() (React Query useMutation)
    → storage.saveMealLog(log)
      → IndexedDbProvider: put() into the `mealLogs` store — always an insert for a new id, matching "append-only, never overwrite" (see ARCHITECTURE.md §2)
      (or) → SyncService: writes to IndexedDbProvider first (optimistic, so the UI never waits on network), then queues the same write for the configured GoogleSheetsProvider and flushes opportunistically
  → onSuccess: React Query invalidates the ['mealLogs'] query key
  → any mounted component reading meal logs (Dashboard, Analytics, Calendar, Expenses) automatically refetches from IndexedDB and re-renders with the new totals
```

Nothing in the component layer knows whether the active backend is IndexedDB alone or IndexedDB+Sheets — that's entirely encapsulated in which `StorageProvider` `StorageContext` handed back (see STORAGE_PROVIDERS.md).

## Deleting a meal log

`deleteMealLog(id)` does **not** remove the IndexedDB row — it sets `deleted: true` (a tombstone) and `getMealLogs()` filters tombstoned rows out. This mirrors the same rule server-side in the Google Apps Script backend (`softDeleteById_` in `google-apps-script/Utils.gs`), so a food's history is never silently destroyed by an edit or accidental delete once synced.

## Cross-feature aggregation (Dashboard, Analytics, Expenses, Goals)

These four features each fetch `MealLog[]` for their own date range and derive everything else client-side with small pure functions (`dashboardService.ts`, `analyticsService.ts`, `expenseService.ts`, `goalService.ts`) — there's no server-side aggregation endpoint. This keeps the Apps Script backend simple (just CRUD) and keeps all the "what does 73% protein progress mean" logic in one place per feature, testable without a network or a spreadsheet.

`DailySummary` exists in the schema as a cache slot for this aggregation (see ARCHITECTURE.md §2) but nothing currently writes to it automatically — it's there for a future batch job that replays `MealLogs` once logs grow large enough that live aggregation becomes a performance concern.

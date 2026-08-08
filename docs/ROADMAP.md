# Roadmap

This is v1. Everything below is intentionally **not implemented** — each item notes the extension point already in place (if any) so a contributor can see exactly where it plugs in, rather than needing to refactor the core architecture first.

## Near-term (natural next features)

- **Recipe builder UI.** The storage interface and Google Sheets backend already fully support `Recipe` (`getRecipes`/`saveRecipe`/`deleteRecipe`, the `Recipes` sheet) — only the create/edit UI and the "compute nutrition from ingredients" service are missing. Would live in `src/features/recipes/`, following the same pattern as `features/foods/`.
- **Onboarding flow.** `buildDefaultProfile()` (`src/features/profile/services/profileService.ts`) already provides sensible defaults, and the Goals page already edits `UserProfile.goals` — a first-run wizard just needs to call `saveProfile()` once with the user's answers and set `onboardedAt`.
- **CSV import/export.** The JSON backup/restore in Settings → Backup & Data is the foundation; a CSV path would add a sibling parser/serializer in `features/settings/services/dataTransferService.ts`.
- **Test suite.** Vitest + React Testing Library, starting with the pure `services/*.ts` functions in each feature (they take plain data in, return plain data out — no mocking required).

## Designed-for, not built

| Feature | Extension point already in place |
|---|---|
| **Authentication** | None yet — the app is currently single-user per storage backend. `UserProfile` has a fixed id (`'me'`); multi-user would mean parameterizing that and adding an auth provider. |
| **Multi-device cloud sync** | `SyncService` + `GoogleSheetsProvider` already handle single-device-to-cloud sync. True multi-device conflict resolution (two devices editing offline, then reconciling) is not implemented — the current model is last-write-wins per record. |
| **AI meal recognition (photo → foods)** | Not implemented — the *producing* half is missing. The intended `AiMealAnalyzer` interface is documented in `docs/ARCHITECTURE.md` §6 but no code exists yet. The *consuming* half already ships: Settings → Backup & Data → "Import meals from JSON" (`features/settings/services/mealImportService.ts`) takes exactly the kind of structured JSON a vision model would produce and logs it, with matching + preview. Wiring in a real model means implementing `AiMealAnalyzer` to call it and feeding its output into that same importer. |
| **Barcode scanning** | Not yet interfaced. Would plug into the food-creation flow in `features/foods/` — a barcode maps to a `Food.barcode` lookup, already a field on the type. |
| **Health Connect / Google Fit / Apple Health** | Not yet interfaced. Would most naturally arrive as an alternate `MealLog`/weight-log data source reconciled against the existing `StorageProvider`, not a replacement for it. |
| **Push notifications** | Not implemented. The PWA service worker (`vite-plugin-pwa`, `generateSW` mode) would need to move to `injectManifest` mode to add a push handler. |
| **Voice logging** | Not interfaced. Would sit in front of the existing Quick Add flow (`features/meals/`) as an alternate input method producing the same `MealLog` shape. |
| **Meal/recipe recommendations** | Not implemented. `useQuickAddSuggestions` (`features/meals/hooks/`) already ranks foods by meal-tag + frequency + favorites — recommendations would extend that scoring, not replace it. |
| **Desktop app** | The app is a PWA today (installable, but still a web app). A Tauri/Electron wrapper could reuse the entire `src/` tree unchanged, swapping only the storage layer's IndexedDB calls for a native SQLite provider if desired (that's exactly what `StorageProvider` is for). |

## Explicitly out of scope for this project

- Native iOS/Android apps (the PWA install path covers this use case).
- A hosted, multi-tenant SaaS version (this is designed for self-hosting / personal deployment, not a managed product).

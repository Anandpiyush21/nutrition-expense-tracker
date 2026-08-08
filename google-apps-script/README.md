# Google Apps Script backend

Optional cloud sync backend for the Nutrition & Expense Tracker. The app works fully offline on IndexedDB without this — only set it up if you want your data synced to a Google Sheet you own.

## What this is

A single Apps Script **Web App** backed by one Google Sheet with six tabs (`FoodDatabase`, `Recipes`, `MealLogs`, `DailySummary`, `Goals`, `Profile`). It implements the same read/write contract as `src/storage/google-sheets/GoogleSheetsProvider.ts` in the frontend: one GET action per read (`?action=getFoods`), one POST action per write (`{"action": "saveFood", "food": {...}}`).

Apps Script Web Apps only ever expose one URL — there's no path-based routing — so every operation goes through `doGet` / `doPost` in `Code.gs` and is dispatched by the `action` field.

## Setup

1. **Create the Sheet.** Go to [sheets.new](https://sheets.new) and create a blank spreadsheet. Name it whatever you like (e.g. "Nutrition Tracker Data").
2. **Open the script editor.** Extensions → Apps Script.
3. **Copy in the code.** Create a `.gs` file in the editor matching each file in this folder (`Code.gs`, `Utils.gs`, `SheetSetup.gs`, `FoodService.gs`, `RecipeService.gs`, `MealLogService.gs`, `DailySummaryService.gs`, `GoalService.gs`, `ProfileService.gs`, `ImportExportService.gs`) and paste the matching contents. (If you use [`clasp`](https://github.com/google/clasp), you can instead run `clasp create --type sheets` in this folder and `clasp push` — `appsscript.json` is already set up for that.)
4. **Initialize the sheet tabs.** In the script editor, select the `setupSpreadsheet` function (top dropdown) and click **Run**. Grant the permissions it asks for. This creates all six tabs with the correct headers — safe to re-run any time, it won't touch existing data.
5. **(Recommended) Set an API token.** In the script editor, open the built-in console (View → Logs, or just run a one-off function) and execute:
   ```js
   PropertiesService.getScriptProperties().setProperty('API_TOKEN', 'choose-a-long-random-string');
   ```
   This is the shared secret the frontend sends as `?token=`.
6. **Deploy as a Web App.** Deploy → New deployment → type **Web app**.
   - Execute as: **Me**
   - Who has access: **Only myself** (recommended — see Security below)
   - Click Deploy, authorize, and copy the Web App URL.
7. **Configure the frontend.** In the app's `.env` (see `.env.example` at the repo root):
   ```
   VITE_GOOGLE_SHEETS_WEB_APP_URL=https://script.google.com/macros/s/XXXX/exec
   VITE_GOOGLE_SHEETS_API_TOKEN=choose-a-long-random-string
   ```
   Then switch the storage provider to Google Sheets in Settings.

## Sheet column definitions

| Sheet | Columns |
|---|---|
| `FoodDatabase` | `id, name, category, brand, tags, favorite, servingAmount, servingUnit, calories, protein, carbs, fat, fiber, sugar, sodium, priceAmount, currency, notes, imageUrl, barcode, mealSuggestions, archived, createdAt, updatedAt` |
| `Recipes` | `id, name, servings, ingredients, notes, imageUrl, tags, favorite, archived, createdAt, updatedAt` |
| `MealLogs` | `id, date, time, meal, foodId, sourceType, foodNameSnapshot, quantityAmount, quantityUnit, calories, protein, carbs, fat, fiber, sugar, sodium, costAmount, costCurrency, notes, photoUrl, mood, deleted, createdAt` |
| `DailySummary` | `date, calories, protein, carbs, fat, fiber, sugar, sodium, cost, mealCount, updatedAt` |
| `Goals` | `id, type, label, target, unit, period, startDate, active` |
| `Profile` | `id, name, units, heightCm, weightKg, targetWeightKg, age, gender, activityLevel, theme, goals, mealTimes, currency, createdAt, onboardedAt` (single data row) |

Array/object fields (`tags`, `ingredients`, `mealSuggestions`, `goals`, `mealTimes`) are stored as JSON text in one cell and parsed back on read.

## Data model rules enforced server-side

- **`MealLogs` is append-only.** `saveMealLog` only ever inserts a new row for a new `id` — it never overwrites an existing row. `deleteMealLog` sets `deleted = true` rather than removing the row. This matches the "never overwrite logs" requirement: history stays intact even if a food's nutrition facts change later.
- **`DailySummary` is a derived cache.** It's always safely rebuildable by replaying `MealLogs`; the frontend doesn't currently do this replay automatically, but the shape supports it as a future batch job.
- **Every write is serialized** with `LockService.getScriptLock()` so concurrent requests (e.g. two tabs open) can't interleave and corrupt a row.

## Validation & error handling

- Unknown `action` values return `{"error": "Unknown action: ..."}` with no sheet access attempted.
- Malformed POST JSON returns `{"error": "Invalid JSON body"}`.
- Every handler is wrapped in try/catch; failures return `{"error": "<message>"}` rather than throwing an unhandled Apps Script error page. The client (`GoogleSheetsProvider`) treats any `error` field as a thrown `StorageError`.
- Required fields (e.g. `food.id`, `mealLog.id`) are checked before writing; missing ones throw before touching the sheet.

## Rate limiting considerations

Apps Script Web Apps have Google-imposed daily quotas (executions, runtime, and URL Fetch calls) that scale with your Google account type — see the [current quotas](https://developers.google.com/apps-script/guides/services/quotas). For personal single-user use this app is designed for, normal usage stays well under them. If you hit quota errors, batch writes client-side (e.g. queue several meal logs and send them a few seconds apart) rather than firing one request per keystroke.

## Security recommendations

- **Prefer "Only myself" access** on the Web App deployment. This means only your Google account can invoke it at all, independent of the `API_TOKEN` check.
- **Set `API_TOKEN`** (step 5 above) as a second layer, especially if you ever change access to "Anyone" for sharing/demo purposes.
- **Never commit** your Web App URL or token to a public repo if you've set access to "Anyone" — treat the URL itself as a secret in that case. With "Only myself" access, the URL alone isn't enough to read your data (Google's auth still gates it), but keeping the token private is still good hygiene.
- **Rotate the token** any time you suspect it leaked: re-run the `setProperty` call in step 5 with a new value and update `.env`.

## Configuration guide

All configuration lives in Script Properties (server side) and `.env` (client side) — nothing is hardcoded in the `.gs` files. To reconfigure:

```js
// Apps Script editor console
PropertiesService.getScriptProperties().setProperty('API_TOKEN', 'new-value');
```

```bash
# .env
VITE_GOOGLE_SHEETS_WEB_APP_URL=...
VITE_GOOGLE_SHEETS_API_TOKEN=...
```

# Storage providers

Every feature reaches persistence through exactly one hook: `useStorage()` from `src/storage/StorageContext.tsx`. It returns whichever `StorageProvider` (`src/storage/StorageProvider.ts`) is currently active — no feature file ever imports `IndexedDbProvider`, `GoogleSheetsProvider`, or `LocalStorageProvider` directly.

## The three implementations

| Provider | File | When it's used |
|---|---|---|
| `IndexedDbProvider` | `src/storage/indexeddb/IndexedDbProvider.ts` | Default. Always the on-device source of truth. |
| `LocalStorageProvider` | `src/storage/local-storage/LocalStorageProvider.ts` | Opt-in alternative for small datasets/testing — synchronous, simple, but a poor fit for large meal-log history. |
| `GoogleSheetsProvider` | `src/storage/google-sheets/GoogleSheetsProvider.ts` | Talks to the Apps Script Web App (`google-apps-script/`) over HTTPS. Never used bare — always wrapped by `SyncService`. |

## `SyncService`: how "Google Sheets" mode actually works

Selecting "Google Sheets" as the storage backend doesn't switch reads/writes to the network. `SyncService` (`src/storage/sync/SyncService.ts`) wraps `IndexedDbProvider` + `GoogleSheetsProvider`:

- **Reads** always come from `IndexedDbProvider` — instant, works offline.
- **Writes** go to `IndexedDbProvider` first (so the UI updates immediately), then get pushed onto a durable `SyncQueue` (`src/storage/sync/SyncQueue.ts`, persisted in localStorage) and flushed against `GoogleSheetsProvider` opportunistically — on the next write, on an `online` event, or on the next app load.
- A failed or offline flush just leaves the mutation queued; nothing is lost, and ordering is preserved (a failed item stops that flush pass rather than being skipped).

This means the Google Sheet is a **sync target**, not a dependency the UI blocks on — matching the offline-first principle in `docs/ARCHITECTURE.md`.

## Switching providers

Programmatically via `useStorageBackend()`:

```tsx
const { backend, setBackend } = useStorageBackend()
setBackend('google-sheets') // 'indexeddb' | 'local-storage' | 'google-sheets'
```

The preference persists in `localStorage` (`nutritrack:storageBackend`). Google Sheets config (Web App URL + token) can come from either explicit in-app configuration (`setStoredGoogleSheetsConfig`, stored in `localStorage`) or from build-time `.env` vars (`VITE_GOOGLE_SHEETS_WEB_APP_URL`, `VITE_GOOGLE_SHEETS_API_TOKEN`) — explicit config wins if both are set.

## Adding a new backend

Implement the `StorageProvider` interface (`src/storage/StorageProvider.ts`) — every method it declares, nothing more — and register it in `buildProvider()` in `StorageContext.tsx`. No other file changes. This is the whole point of the abstraction: a Supabase, Firebase, or self-hosted REST backend can be added as a fourth option without touching a single feature or component.

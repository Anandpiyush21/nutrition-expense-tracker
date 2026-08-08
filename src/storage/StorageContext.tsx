import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { StorageProvider } from './StorageProvider'
import { IndexedDbProvider } from './indexeddb/IndexedDbProvider'
import { LocalStorageProvider } from './local-storage/LocalStorageProvider'
import { GoogleSheetsProvider, type GoogleSheetsConfig } from './google-sheets/GoogleSheetsProvider'
import { SyncService } from './sync/SyncService'

export type StorageBackend = 'indexeddb' | 'local-storage' | 'google-sheets'

const BACKEND_KEY = 'nutritrack:storageBackend'
const SHEETS_CONFIG_KEY = 'nutritrack:googleSheetsConfig'

export function getStoredBackendPreference(): StorageBackend {
  const stored = localStorage.getItem(BACKEND_KEY)
  return stored === 'local-storage' || stored === 'google-sheets' ? stored : 'indexeddb'
}

export function setStoredBackendPreference(backend: StorageBackend) {
  localStorage.setItem(BACKEND_KEY, backend)
}

function envGoogleSheetsConfig(): GoogleSheetsConfig | null {
  const webAppUrl = import.meta.env.VITE_GOOGLE_SHEETS_WEB_APP_URL as string | undefined
  if (!webAppUrl) return null
  return { webAppUrl, apiToken: import.meta.env.VITE_GOOGLE_SHEETS_API_TOKEN as string | undefined }
}

/** Explicit in-app configuration (Settings) takes priority; falls back to build-time env vars. */
export function getStoredGoogleSheetsConfig(): GoogleSheetsConfig | null {
  const raw = localStorage.getItem(SHEETS_CONFIG_KEY)
  if (raw) return JSON.parse(raw) as GoogleSheetsConfig
  return envGoogleSheetsConfig()
}

export function setStoredGoogleSheetsConfig(config: GoogleSheetsConfig) {
  localStorage.setItem(SHEETS_CONFIG_KEY, JSON.stringify(config))
}

function buildProvider(backend: StorageBackend): StorageProvider {
  switch (backend) {
    case 'local-storage':
      return new LocalStorageProvider()
    case 'google-sheets': {
      const config = getStoredGoogleSheetsConfig()
      const sync = new SyncService()
      if (config?.webAppUrl) sync.setRemote(new GoogleSheetsProvider(config))
      return sync
    }
    case 'indexeddb':
    default:
      return new IndexedDbProvider()
  }
}

interface StorageContextValue {
  provider: StorageProvider
  backend: StorageBackend
  setBackend: (backend: StorageBackend) => void
}

const StorageContext = createContext<StorageContextValue | null>(null)

export function StorageProviderRoot({ children }: { children: ReactNode }) {
  const [backend, setBackendState] = useState<StorageBackend>(() => getStoredBackendPreference())
  const provider = useMemo(() => buildProvider(backend), [backend])

  const setBackend = (next: StorageBackend) => {
    setStoredBackendPreference(next)
    setBackendState(next)
  }

  const value = useMemo(() => ({ provider, backend, setBackend }), [provider, backend])

  return <StorageContext.Provider value={value}>{children}</StorageContext.Provider>
}

/** The one hook every feature uses to reach persistence — never import a concrete provider directly. */
export function useStorage(): StorageProvider {
  const ctx = useContext(StorageContext)
  if (!ctx) throw new Error('useStorage must be used within StorageProviderRoot')
  return ctx.provider
}

export function useStorageBackend() {
  const ctx = useContext(StorageContext)
  if (!ctx) throw new Error('useStorageBackend must be used within StorageProviderRoot')
  return { backend: ctx.backend, setBackend: ctx.setBackend }
}

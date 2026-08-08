/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_SHEETS_WEB_APP_URL?: string
  readonly VITE_GOOGLE_SHEETS_API_TOKEN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath } from 'node:url'

// Project-page GitHub Pages deployment: https://Anandpiyush21.github.io/nutrition-expense-tracker/
// Change BASE_PATH to '/' if you deploy to a custom domain or a <user>.github.io
// user/org page instead — see docs/DEPLOYMENT.md. Only applied for production
// builds — local dev always serves at '/', since the subpath is purely a
// GitHub Pages deployment concern and would otherwise add unnecessary friction
// (and an extra path segment) to every local dev URL.
const BASE_PATH = '/nutrition-expense-tracker/'

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  const base = command === 'build' ? BASE_PATH : '/'

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
        manifest: {
          name: 'Nutrition & Expense Tracker',
          short_name: 'NutriTrack',
          description: 'Track nutrition, food expenses, and eating habits.',
          theme_color: '#0b0f14',
          background_color: '#0b0f14',
          display: 'standalone',
          start_url: base,
          scope: base,
          icons: [
            { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
            { src: 'pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
          // SPA routes (e.g. /foods, /calendar) must resolve to the app shell when
          // opened offline or installed — without this, a direct/offline nav to a
          // deep route 404s instead of letting the client router take over.
          navigateFallback: `${base}index.html`,
          navigateFallbackDenylist: [/^\/(assets|icons)\//],
          runtimeCaching: [
            {
              // Google Apps Script Web App calls (only relevant when the Google
              // Sheets storage provider is active) — prefer fresh data, fall back
              // to the last successful response when offline.
              urlPattern: ({ url }) => url.hostname === 'script.google.com',
              handler: 'NetworkFirst',
              options: {
                cacheName: 'google-sheets-api',
                networkTimeoutSeconds: 8,
                expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 },
              },
            },
          ],
        },
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { audioIndex, audioPairIds } from './scripts/vite-audio-index.ts'
import { buildVersion } from './scripts/build-version.ts'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(buildVersion()),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  plugins: [
    react(),
    tailwindcss(),
    audioIndex(),
    VitePWA({
      // `src/platform/appUpdate.ts` registers the worker, and changes versions when asked.
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      workbox: {
        importScripts: ['/update-worker.js'],
        globIgnores: ['update-worker.js'],
        // The shell and the fonts of every language. Recordings are saved per language below.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // One cache for each pair, filled in the background for the active one by
        // `platform/offlineAudio.ts`, and otherwise clip by clip as they are played.
        runtimeCaching: audioPairIds().map((pairId) => ({
          urlPattern: new RegExp(`/audio/${pairId}/.+\\.(?:mp3|wav)$`),
          handler: 'CacheFirst' as const,
          options: {
            cacheName: `audio-${pairId}`,
            cacheableResponse: { statuses: [200] },
          },
        })),
      },
      manifest: {
        name: 'Safote',
        short_name: 'Safote',
        description: 'רכישת שפה רגועה, גם בלי חיבור לרשת',
        lang: 'he',
        dir: 'rtl',
        id: '/',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#f3eee4',
        theme_color: '#f3eee4',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
})

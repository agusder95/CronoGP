import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import packageInfo from './package.json' with { type: 'json' }

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(packageInfo.version) },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      injectRegister: null,
      registerType: 'prompt',
      manifest: {
        id: '/',
        name: 'CronoGP',
        short_name: 'CronoGP',
        lang: 'es',
        description: 'Calendario, horarios y resultados de Fórmula 1',
        start_url: '/races',
        scope: '/',
        display: 'standalone',
        theme_color: '#15151b',
        background_color: '#15151b',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        cacheId: 'cronogp',
        cleanupOutdatedCaches: false,
        clientsClaim: true,
        skipWaiting: false,
        inlineWorkboxRuntime: true,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [
          /^\/(assets|icons)\//,
          /^\/(sw\.js|manifest\.webmanifest)$/,
        ],
        globPatterns: ['**/*.{html,js,css,png,svg}'],
        globIgnores: ['**/404.html'],
      },
    }),
  ],
})

/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Served from https://whitesoulx.github.io/bachai/ on GitHub Pages.
export default defineConfig({
  base: '/bachai/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icon-192.png'],
      manifest: {
        name: 'বাছাই — Bachai',
        short_name: 'বাছাই',
        description: 'Compare travel and food options in Bangladesh, then choose.',
        lang: 'bn',
        theme_color: '#00664f',
        background_color: '#eef1ec',
        display: 'standalone',
        start_url: '/bachai/',
        scope: '/bachai/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Chemins relatifs : l'application fonctionne à la racine d'un domaine comme dans un sous-dossier.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Paume — tutoriels de massage',
        short_name: 'Paume',
        description: 'Tutoriels de massage animés, pas à pas : relaxant, sportif, dos et nuque, traditions.',
        lang: 'fr',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F0E5DB',
        theme_color: '#F0E5DB',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      // Nouvelle version activée dès qu'elle est téléchargée (sinon elle attend que l'appli soit entièrement fermée).
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'], skipWaiting: true, clientsClaim: true, cleanupOutdatedCaches: true },
    }),
  ],
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'ARTEX Mobile',
        short_name: 'ARTEX',
        description: 'Painel móvel para sua instalação ARTEX.',
        theme_color: '#080d18',
        background_color: '#080d18',
        display: 'standalone',
        start_url: '/',
        icons: []
      }
    })
  ],
  server: { port: 5173 }
});
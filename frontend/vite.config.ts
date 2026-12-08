import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const backend = 'http://localhost:3000'

export default defineConfig({
  base: '/panel-assets/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  server: {
    proxy: {
      '/api': backend,
      '/login': backend,
      '/logout': backend,
      // Only form/JSON writes go to Express; GET /dashboard and /admin are served by Vite in dev.
      '/dashboard': { target: backend, bypass: (req) => (req.method === 'GET' ? req.url : undefined) },
      '/admin': { target: backend, bypass: (req) => (req.method === 'GET' ? req.url : undefined) },
    },
  },
})

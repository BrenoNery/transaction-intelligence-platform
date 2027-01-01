import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The proxy mirrors nginx.conf, so the browser always talks to a single origin.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: process.env.ANALYTICS_URL ?? 'http://localhost:8000',
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})

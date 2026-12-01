import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The Account portal runs on http://127.0.0.1:5173 (OAuth callback addresses must use 127.0.0.1, not "localhost").
// Calls to /api/** are forwarded to the backend, so the browser sees one origin for the API.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: false,
      },
    },
  },
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Only proxy actual API calls, not the React join page route
      '/api/v1': 'http://localhost:8000',
      '/v1': 'http://localhost:8000',
      '/wallet': 'http://localhost:8000',
      // /join/{slug}/otp and /join/{slug} POST calls go to backend
      // but GET /join/{slug} is handled by React Router client-side
    }
  }
})

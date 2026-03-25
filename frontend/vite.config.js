import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { 
    host: '0.0.0.0', 
    port: 80,
    allowedHosts: ['silver.soohwalee.com'],
    proxy: {
      '/api': {
        target: 'http://silver_backend:5000', // 👈 여기를 'backend'에서 'silver_backend'로 수정!
        changeOrigin: true
      }
    }
  }
})
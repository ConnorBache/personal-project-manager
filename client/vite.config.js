import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  build: { assetsInlineLimit: 0, license: { fileName: 'third-party-licenses.md' } },
  server: {
    host: '127.0.0.1',
    proxy: { '/api': 'http://127.0.0.1:' + (process.env.PPM_PORT || 4173) },
  },
})

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const apiPaths = ['/accounts', '/login', '/logout', '/boards', '/tasks', '/categories', '/reports', '/users', '/me']

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: Object.fromEntries(apiPaths.map((path) => [path, 'http://localhost:3000'])),
  },
})

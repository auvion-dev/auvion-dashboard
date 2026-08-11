import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const config = defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src'
    }
  },
  server: {
    port: 5173
  }
})

// Electron plugin nur in dev mit electron, nicht in web
try {
  if (process.env.npm_lifecycle_event !== 'dev:web') {
    const electron = require('vite-plugin-electron')
    config.plugins.push(
      electron({
        main: {
          entry: 'electron/main.ts',
          vite: {
            build: {
              rollupOptions: {
                external: ['better-sqlite3']
              }
            }
          }
        }
      })
    )
  }
} catch (e) {
  // Electron plugin not needed for web-only
}

export default config

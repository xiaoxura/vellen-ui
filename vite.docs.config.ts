import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  root: resolve(__dirname, 'docs'),
  plugins: [react()],
  resolve: {
    alias: {
      'vellen-ui': resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 5179,
    host: '127.0.0.1',
  },
  build: {
    outDir: resolve(__dirname, 'dist-docs'),
    emptyOutDir: true,
  },
})

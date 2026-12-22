import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  publicDir: 'public',
  build: { outDir: 'dist', manifest: 'manifest.json', emptyOutDir: true, assetsInlineLimit: 0, chunkSizeWarningLimit: 900, rollupOptions: { input: 'src/main.js' } }
})

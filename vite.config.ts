import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The app is served at tylerlagaly.com/aurasell/rev-home/ through a rewrite on the
// personal site. Building into a matching folder means the same output works on the
// prototype's own Vercel domain and behind the rewrite. See docs/decisions/0002.
export const BASE = '/aurasell/rev-home/'

export default defineConfig({
  base: BASE,
  plugins: [react(), tailwindcss()],
  build: { outDir: 'dist/aurasell/rev-home', emptyOutDir: true },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
})

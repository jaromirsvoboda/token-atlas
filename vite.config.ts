/// <reference types="vitest/config" />
import { defineConfig } from 'vitest/config'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { svelteTesting } from '@testing-library/svelte/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte(), svelteTesting()],
  build: {
    // The per-encoding rank tables are intentionally large but lazy-loaded
    // (their own chunks, fetched on first use) — the initial bundle is ~20 KB
    // gzipped. Raise the warning ceiling so these expected big data chunks
    // don't trip the 500 KB alarm.
    chunkSizeWarningLimit: 2100,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
})

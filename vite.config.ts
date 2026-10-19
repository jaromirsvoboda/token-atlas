/// <reference types="vitest/config" />
import { defineConfig } from 'vitest/config'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { svelteTesting } from '@testing-library/svelte/vite'

// https://vite.dev/config/
const base = (process.env.VITE_BASE ?? '/').replace(/\/?$/, '/')

export default defineConfig({
  base,
  plugins: [
    svelte(),
    svelteTesting(),
  ],
  preview: {
    allowedHosts: true,
  },
  build: {
    // The per-tokenizer data tables are intentionally large but lazy-loaded
    // (their own chunks, fetched on first use) — the initial bundle is ~21 KB
    // gzipped. The biggest is LLaMA-3's baked vocab (~3.2 MB raw). Raise the
    // warning ceiling so these expected big data chunks don't trip the alarm.
    chunkSizeWarningLimit: 3300,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
})

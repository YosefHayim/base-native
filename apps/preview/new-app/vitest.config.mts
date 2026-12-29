import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    root: fileURLToPath(new URL('.', import.meta.url)),
    include: ['*.test.mjs'],
    // Milliseconds. Every page loads all components, and GitHub's computers are
    // slower than ours.
    testTimeout: 60_000,
    expect: { poll: { timeout: 10_000 } },
    maxConcurrency: 4,
  },
})

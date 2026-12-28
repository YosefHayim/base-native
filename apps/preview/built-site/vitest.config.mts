import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const thisFolder = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  test: {
    root: thisFolder,
    include: ['*.test.mjs'],
    // GitHub's computers are slower than ours.
    expect: { poll: { timeout: 10_000 } },
  },
})

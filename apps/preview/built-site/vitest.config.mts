import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const thisFolder = fileURLToPath(new URL('.', import.meta.url))
const websiteFolder = fileURLToPath(new URL('../src', import.meta.url))

// They look at single pictures of a movement. GitHub's computers have no graphics
// card and leave most pictures out, so these run on a real computer, before each
// release: pnpm --filter preview test:movement
const MOVEMENT_TESTS = '*.movement.test.mjs'

export default defineConfig({
  resolve: { alias: { '@': websiteFolder } },
  test: {
    root: thisFolder,
    // A second try only on GitHub. Its summary names every test that needed one.
    retry: process.env.CI ? 1 : 0,
    // GitHub's computers are slower than ours.
    expect: { poll: { timeout: 10_000 } },
    projects: [
      {
        extends: true,
        test: {
          name: 'rules',
          include: ['*.test.mjs'],
          exclude: [MOVEMENT_TESTS],
        },
      },
      {
        extends: true,
        test: { name: 'movement', include: [MOVEMENT_TESTS] },
      },
    ],
  },
})

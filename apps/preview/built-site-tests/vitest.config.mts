import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

import { EvenPartsSequencer } from './even-parts.mjs'

const thisFolder = fileURLToPath(new URL('.', import.meta.url))
const websiteFolder = fileURLToPath(new URL('../src', import.meta.url))

// They look at single pictures of a movement. GitHub's computers have no graphics
// card and leave most pictures out, so these run on a real computer, before each
// release: pnpm --filter preview test:movement
const MOVEMENT_TESTS = '*.movement.test.mjs'

// These read what add-pictures-and-texts.mjs adds to the site.
const PICTURE_AND_TEXT_TESTS = [
  'answers.test.mjs',
  'pictures-and-texts.test.mjs',
]

export default defineConfig({
  resolve: { alias: { '@': websiteFolder } },
  test: {
    root: thisFolder,
    sequence: { sequencer: EvenPartsSequencer },
    // Each file opens a browser of its own. More than two at once take the time
    // from each other on GitHub's computers, and a test that watches a movement
    // or a limit in seconds then fails without a fault.
    maxWorkers: process.env.CI ? 2 : undefined,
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
          exclude: [MOVEMENT_TESTS, ...PICTURE_AND_TEXT_TESTS],
        },
      },
      {
        extends: true,
        test: { name: 'pictures-and-texts', include: PICTURE_AND_TEXT_TESTS },
      },
      {
        extends: true,
        test: { name: 'movement', include: [MOVEMENT_TESTS] },
      },
    ],
  },
})

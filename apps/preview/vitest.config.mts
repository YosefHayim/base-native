import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

import kitPackage from '../../packages/ui/package.json' with { type: 'json' }

const storybookDir = fileURLToPath(new URL('./.storybook', import.meta.url))
const sourceFolder = fileURLToPath(new URL('./src', import.meta.url))
const soundFolder = fileURLToPath(new URL('./src/sound', import.meta.url))
const kitFolder = fileURLToPath(
  new URL('../../packages/ui/src', import.meta.url),
)
const commandFolder = fileURLToPath(
  new URL('../../packages/ui/command', import.meta.url),
)
const svgStub = fileURLToPath(
  new URL('../../packages/ui/tests/react-native-svg-stub.ts', import.meta.url),
)

type PublishedFile = string | { 'react-native': string }

// Most names have one file. A few have one for phones and one for the web, and the
// tests of the website always took the one for phones.
function readFileForPhones(publishedFile: PublishedFile) {
  if (typeof publishedFile == 'string') {
    return publishedFile
  }

  return publishedFile['react-native']
}

// The package says where each name lies: "touchmade/button" is the file
// "./src/buttons/button/button.tsx". The start of a whole app isn't published.
function listKitAliases() {
  const publishedFiles: [string, PublishedFile][] = Object.entries(
    kitPackage.exports,
  )

  const aliases = publishedFiles
    .filter(function isOneFile([name]) {
      // "." is the whole package, and "./icons/*" stands for many files.
      return name != '.' && name.includes('*') == false
    })
    .map(function addAlias([name, publishedFile]) {
      // "./button" is what people import as "touchmade/button".
      return {
        find: name.replace('.', 'touchmade'),
        replacement: join(kitFolder, '..', readFileForPhones(publishedFile)),
      }
    })

  return [
    ...aliases,
    { find: 'touchmade/kit', replacement: join(kitFolder, 'kit') },
    { find: 'touchmade-source', replacement: kitFolder },
  ]
}

export default defineConfig({
  test: {
    projects: [
      {
        resolve: {
          alias: [
            // The players of a phone need the phone. These are the website's.
            {
              find: './sound-player',
              replacement: `${soundFolder}/sound-player.web.ts`,
            },
            {
              find: '@/sound/film-player',
              replacement: `${soundFolder}/film-player.web.tsx`,
            },
            {
              find: '@/sound/feed-film',
              replacement: `${soundFolder}/feed-film.web.tsx`,
            },
            { find: 'react-native', replacement: 'react-native-web' },
            { find: 'react-native-svg', replacement: svgStub },
            { find: '@', replacement: sourceFolder },
            // The npx command. "touchmade/command" is a component of the kit.
            { find: 'touchmade-command', replacement: commandFolder },
            ...listKitAliases(),
          ],
        },
        test: {
          name: 'unit',
          include: ['src/**/*.test.{ts,tsx}'],
        },
      },
      {
        plugins: [
          storybookTest({
            configDir: storybookDir,
            storybookScript:
              'pnpm exec storybook dev --port 6006 --host 127.0.0.1 --ci',
          }),
        ],
        // Found only while a test runs, they would bring a second React along.
        optimizeDeps: {
          include: ['react-dom', 'react-dom/client', 'react-dom/server'],
        },
        test: {
          name: 'storybook',
          // A second try only on GitHub. Its summary names every test that needed one.
          retry: process.env.CI ? 1 : 0,
          browser: {
            enabled: true,
            headless: true,
            instances: [{ browser: 'chromium' }],
            provider: playwright({
              // Storybook's click is not a user gesture, so Chromium blocks video.play().
              launchOptions: {
                args: ['--autoplay-policy=no-user-gesture-required'],
              },
            }),
          },
        },
      },
    ],
  },
})

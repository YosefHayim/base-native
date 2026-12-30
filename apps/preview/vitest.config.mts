import { readdirSync } from 'node:fs'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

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

// The kit has a folder for each kind of component, and the website leaves the
// folder out: "touchmade/button" is the file "buttons/button.tsx". Only the start
// of a whole app keeps its folder: "touchmade/kit/pieces/button".
function listKitAliases() {
  const paths = readdirSync(kitFolder, { recursive: true, encoding: 'utf8' })

  const aliases = paths
    .filter(function isComponent(path) {
      const isCode = path.endsWith('.ts') || path.endsWith('.tsx')

      return isCode && path.startsWith('kit/') == false
    })
    .map(function addAlias(path) {
      const pathWithoutEnding = path.slice(0, path.lastIndexOf('.'))

      return {
        find: `touchmade/${basename(pathWithoutEnding)}`,
        replacement: join(kitFolder, pathWithoutEnding),
      }
    })

  return [...aliases, { find: 'touchmade', replacement: kitFolder }]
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
          include: ['src/**/*.test.{ts,tsx,mjs}'],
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

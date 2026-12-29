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
const svgStub = fileURLToPath(
  new URL('../../packages/ui/react-native-svg-stub.ts', import.meta.url),
)

// The kit has a folder for each kind of component, and the website leaves the
// folder out: "touchmade/button" is the file "buttons/button.tsx".
function listKitAliases() {
  const paths = readdirSync(kitFolder, { recursive: true, encoding: 'utf8' })

  return paths
    .filter(function isCode(path) {
      return path.endsWith('.ts') || path.endsWith('.tsx')
    })
    .map(function addAlias(path) {
      const pathWithoutEnding = path.slice(0, path.lastIndexOf('.'))

      return {
        find: `touchmade/${basename(pathWithoutEnding)}`,
        replacement: join(kitFolder, pathWithoutEnding),
      }
    })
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

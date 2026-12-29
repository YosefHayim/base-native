import { fileURLToPath } from 'node:url'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

const storybookDir = fileURLToPath(new URL('./.storybook', import.meta.url))
const sourceFolder = fileURLToPath(new URL('./src', import.meta.url))
const soundFolder = fileURLToPath(new URL('./src/sound', import.meta.url))
const controlsFolder = fileURLToPath(
  new URL('../../packages/ui/src', import.meta.url),
)
const svgStub = fileURLToPath(
  new URL('../../packages/ui/react-native-svg-stub.ts', import.meta.url),
)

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
            { find: 'touchmade', replacement: controlsFolder },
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

import { fileURLToPath } from 'node:url'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

const storybookDir = fileURLToPath(new URL('./.storybook', import.meta.url))
const reactNativeStub = fileURLToPath(
  new URL('../../packages/ui/react-native-stub.ts', import.meta.url),
)

export default defineConfig({
  test: {
    projects: [
      {
        resolve: {
          alias: { 'react-native': reactNativeStub },
        },
        test: {
          name: 'unit',
          include: ['src/**/*.test.ts'],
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

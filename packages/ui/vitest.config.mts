import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

const reactNativeStub = fileURLToPath(
  new URL('./react-native-stub.ts', import.meta.url),
)
const reactNativeSvgStub = fileURLToPath(
  new URL('./react-native-svg-stub.ts', import.meta.url),
)

export default defineConfig({
  resolve: {
    alias: {
      'react-native': reactNativeStub,
      'react-native-svg': reactNativeSvgStub,
    },
  },
  test: {
    globals: true,
    deps: {
      optimizer: {
        ssr: {
          enabled: true,
          include: ['@testing-library/react-native', 'test-renderer'],
        },
      },
    },
    setupFiles: ['./vitest.setup.ts'],
  },
})

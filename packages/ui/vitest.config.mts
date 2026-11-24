import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

const reactNativeStub = fileURLToPath(
  new URL('./react-native-stub.ts', import.meta.url),
)

export default defineConfig({
  resolve: {
    alias: {
      'react-native': reactNativeStub,
    },
  },
  test: {
    deps: {
      inline: ['react-native'],
    },
  },
})

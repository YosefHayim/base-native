// The URL of Node, because React Native declares another one.
import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vitest/config'

const reactNativeStub = fileURLToPath(
  new URL('./tests/react-native-stub.ts', import.meta.url),
)
const reactNativeSvgStub = fileURLToPath(
  new URL('./tests/react-native-svg-stub.ts', import.meta.url),
)

export default defineConfig({
  resolve: {
    alias: {
      'react-native': reactNativeStub,
      'react-native-svg': reactNativeSvgStub,
    },
  },
  test: {
    setupFiles: ['./tests/default-design.ts'],
  },
})

import { vi } from 'vitest'

import type { Theme } from './src/theme'

// These tests call a control as a plain function, where React has no context to
// read the theme from. They all see the default theme. Switching themes is
// tested in the browser, in the preview app.
vi.mock('./src/theme-provider', async function useDefaultTheme() {
  const { theme } = await import('./src/theme')
  const { defaultLanguage } = await import('./src/language')

  return {
    useLanguage: function readDefaultLanguage() {
      return defaultLanguage
    },
    useVibration: function skipVibration() {
      return function stayStill() {}
    },
    useTheme: function readDefaultTheme() {
      return theme
    },
    useLooks: function describeDefaultLooks<Looks>(
      describeLooks: (theme: Theme) => Looks,
    ) {
      return describeLooks(theme)
    },
    prepareLooks: function skipPreparing() {},
  }
})

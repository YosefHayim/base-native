import { Stack } from 'expo-router'
import type { ComponentType } from 'react'
import { Platform, StyleSheet } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { type ColorMode, design } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { createLanguage } from 'touchmade/language'

import { useFilmsTakeTurns } from '@/sound/use-films-take-turns'

const docsLanguage = createLanguage({ locale: 'en-US' })

// The website has its own light and dark button. On a phone the docs are light.
const docsColorMode: ColorMode = Platform.select({
  web: 'system',
  default: 'light',
})

const FontSwitch = pickFontSwitch()

export default function RootLayout() {
  useFilmsTakeTurns()

  return (
    <DesignProvider colorMode={docsColorMode} language={docsLanguage}>
      <SafeAreaProvider style={looks.provider}>
        <Stack screenOptions={{ headerShown: false }} />
        {FontSwitch != null && <FontSwitch />}
      </SafeAreaProvider>
    </DesignProvider>
  )
}

// Expo leaves out what stands behind __DEV__, so the published website has
// neither the switch nor the fonts it compares.
function pickFontSwitch(): ComponentType | null {
  if (__DEV__ && process.env.EXPO_OS == 'web') {
    return require('@/site-font/comparison/font-switch').FontSwitch
  }

  return null
}

const looks = StyleSheet.create({
  provider: {
    flex: 1,
    backgroundColor: design.background,
  },
})

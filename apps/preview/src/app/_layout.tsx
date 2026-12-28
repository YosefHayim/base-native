import 'react-native-gesture-handler'

import { Stack } from 'expo-router'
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

export default function RootLayout() {
  useFilmsTakeTurns()

  return (
    <DesignProvider colorMode={docsColorMode} language={docsLanguage}>
      <SafeAreaProvider style={looks.provider}>
        <Stack screenOptions={{ headerShown: false }} />
      </SafeAreaProvider>
    </DesignProvider>
  )
}

const looks = StyleSheet.create({
  provider: {
    flex: 1,
    backgroundColor: design.background,
  },
})

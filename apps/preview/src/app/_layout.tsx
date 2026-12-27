import 'react-native-gesture-handler'

import { type ColorMode, design } from 'base-native/design'
import { DesignProvider } from 'base-native/design-provider'
import { createLanguage } from 'base-native/language'
import { Stack } from 'expo-router'
import { Platform, StyleSheet } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'

const docsLanguage = createLanguage({ locale: 'en-US' })

// The website has its own light and dark button. On a phone the docs are light.
const docsColorMode: ColorMode = Platform.select({
  web: 'system',
  default: 'light',
})

export default function RootLayout() {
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

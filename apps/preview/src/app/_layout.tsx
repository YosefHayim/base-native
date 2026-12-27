import 'react-native-gesture-handler'

import { createLanguage } from 'base-native/language'
import { type ColorMode, theme } from 'base-native/theme'
import { ThemeProvider } from 'base-native/theme-provider'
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
    <ThemeProvider colorMode={docsColorMode} language={docsLanguage}>
      <SafeAreaProvider style={looks.provider}>
        <Stack screenOptions={{ headerShown: false }} />
      </SafeAreaProvider>
    </ThemeProvider>
  )
}

const looks = StyleSheet.create({
  provider: {
    flex: 1,
    backgroundColor: theme.background,
  },
})

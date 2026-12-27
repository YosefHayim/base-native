import 'react-native-gesture-handler'

import { LocaleProvider } from 'base-native/locale'
import { theme } from 'base-native/theme'
import { Stack } from 'expo-router'
import { StyleSheet } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'

export default function RootLayout() {
  return (
    <LocaleProvider locale="en-US">
      <SafeAreaProvider style={looks.provider}>
        <Stack screenOptions={{ headerShown: false }} />
      </SafeAreaProvider>
    </LocaleProvider>
  )
}

const looks = StyleSheet.create({
  provider: {
    flex: 1,
    backgroundColor: theme.background,
  },
})

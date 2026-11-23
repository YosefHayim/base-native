import 'react-native-gesture-handler'

import { theme } from 'base-native/theme'
import { Stack } from 'expo-router'
import { StyleSheet } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'

export default function RootLayout() {
  return (
    <SafeAreaProvider style={looks.provider}>
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaProvider>
  )
}

const looks = StyleSheet.create({
  provider: {
    flex: 1,
    backgroundColor: theme.background,
  },
})

import { theme } from 'base-native/theme'
import { Slot } from 'expo-router'
import { StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { DocsShell } from '@/docs/docs-shell'

export default function DocsLayout() {
  return (
    <SafeAreaView style={looks.safe}>
      <DocsShell>
        <Slot />
      </DocsShell>
    </SafeAreaView>
  )
}

const looks = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.background,
  },
})

import { design } from 'base-native/design'
import { Slot } from 'expo-router'
import { useEffect } from 'react'
import { StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { DocsShell } from '@/docs/docs-shell'
import { installDocsDocument } from '@/docs/theme-document'

installDocsDocument()

export default function DocsLayout() {
  useEffect(installDocsDocument, [])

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
    overflow: 'hidden',
    backgroundColor: design.background,
  },
})

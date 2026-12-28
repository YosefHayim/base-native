import { Slot } from 'expo-router'
import { useEffect } from 'react'
import { StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { design } from 'touchmade/design'

import { installCursors } from '@/docs/cursors'
import { DocsShell } from '@/docs/docs-shell'
import { installDocsDocument } from '@/docs/theme-document'
import { WebsiteOffer } from '@/offer/website-offer'

installDocsDocument()

export default function DocsLayout() {
  useEffect(installDocsDocument, [])
  useEffect(installCursors, [])

  return (
    <SafeAreaView style={looks.safe}>
      <DocsShell>
        <Slot />
      </DocsShell>
      <WebsiteOffer />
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

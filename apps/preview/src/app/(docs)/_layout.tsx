import { Slot } from 'expo-router'
import { useEffect } from 'react'
import { StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { design } from 'touchmade/design'

import { DocsShell } from '@/docs/docs-shell'
import { LostPage } from '@/docs/lost-page'
import { installDocsDocument } from '@/docs/theme-document'
import { WebsiteOffer } from '@/offer/website-offer'

installDocsDocument()

export const unstable_settings = { screenErrorBoundary: LostPage }

export default function DocsLayout() {
  useEffect(installDocsDocument, [])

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

import { Slot } from 'expo-router'
import { useEffect } from 'react'
import { Platform, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { design } from 'touchmade/design'

import { installCursors } from '@/docs/cursors'
import { DocsShell } from '@/docs/docs-shell'
import { LostPage } from '@/docs/lost-page'
import { takeCampaignWords } from '@/docs/page-address'
import { installDocsDocument } from '@/docs/theme-document'
import { WebsiteOffer } from '@/offer/website-offer'

installDocsDocument()

export const unstable_settings = { screenErrorBoundary: LostPage }

export default function DocsLayout() {
  useEffect(installDocsDocument, [])
  useEffect(installCursors, [])

  useEffect(function noticeCampaign() {
    if (Platform.OS != 'web') {
      return
    }

    // The router first writes the whole address once more, right after this.
    const timer = setTimeout(takeCampaignWords)

    return function stopTimer() {
      clearTimeout(timer)
    }
  }, [])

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

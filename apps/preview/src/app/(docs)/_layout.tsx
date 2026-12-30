import { Slot, usePathname } from 'expo-router'
import { useEffect } from 'react'
import { StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { design } from 'touchmade/design'

import { WebsiteAssistant } from '@/assistant/website-assistant'
import { WebsiteConsent } from '@/consent/website-consent'
import { installCursors } from '@/docs/shell/cursors'
import { DocsShell } from '@/docs/shell/docs-shell'
import { LostPage } from '@/docs/shell/lost-page'
import { THANK_YOU_PAGE } from '@/docs/shell/thank-you-page'
import { installDocsDocument } from '@/docs/theme/theme-document'
import { WebsiteOffer } from '@/offer/website-offer'
import { WebsiteSupport } from '@/support/website-support'

installDocsDocument()

export const unstable_settings = { screenErrorBoundary: LostPage }

export default function DocsLayout() {
  useEffect(installDocsDocument, [])
  useEffect(installCursors, [])

  // A buyer's page asks nothing and offers nothing.
  const isThankYouPage = usePathname() == THANK_YOU_PAGE

  return (
    <SafeAreaView style={styles.safe}>
      {/* The keyboard and a screen reader reach the question first. */}
      {isThankYouPage == false && <WebsiteConsent />}
      <DocsShell>
        <Slot />
      </DocsShell>
      {isThankYouPage == false && (
        <>
          <WebsiteOffer />
          <WebsiteSupport />
          <WebsiteAssistant />
        </>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: design.background,
  },
})

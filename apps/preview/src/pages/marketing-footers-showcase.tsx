import { MarketingFooter } from 'base-native/marketing-footers'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/marketing-footers.json'
import { flushSectionLook, MarketingSheet } from '@/docs/marketing-sheet'

export function MarketingFootersShowcase() {
  const [note, setNote] = useState('')

  function showOpenedLink(label: string) {
    setNote(`${copy.showcase.openedNote} ${label}`)
  }

  function confirmSubscription() {
    setNote(copy.showcase.subscribedNote)
  }

  return (
    <MarketingSheet>
      <MarketingFooter
        copy={copy.showcase.footer}
        entrance="none"
        onLinkPress={showOpenedLink}
        onSubscribePress={confirmSubscription}
        style={flushSectionLook}
        variant="large-02"
      />

      {note != '' && (
        <Text accessibilityLiveRegion="polite" style={looks.note}>
          {note}
        </Text>
      )}
    </MarketingSheet>
  )
}

const looks = StyleSheet.create({
  note: {
    minHeight: 22,
    color: theme.mutedForeground,
    fontSize: 15,
    textAlign: 'center',
  },
})

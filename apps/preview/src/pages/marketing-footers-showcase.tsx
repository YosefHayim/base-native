import { CrossFade } from 'base-native/cross-fade'
import { MarketingFooter } from 'base-native/marketing-footers'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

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
        layout="large-02"
      />

      <View accessibilityLiveRegion="polite" style={looks.noteRoom}>
        <CrossFade name={note}>
          {note != '' && <Text style={looks.note}>{note}</Text>}
        </CrossFade>
      </View>
    </MarketingSheet>
  )
}

const looks = StyleSheet.create({
  // Takes back the gap of the sheet while there is no note.
  noteRoom: {
    marginTop: -16,
  },
  note: {
    paddingTop: 16,
    color: theme.mutedForeground,
    fontSize: 15,
    textAlign: 'center',
  },
})

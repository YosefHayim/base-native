import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { NoticeBar } from 'base-native/notice-bar'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/notice-bar.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function NoticeBarShowcase() {
  const [isDismissed, setIsDismissed] = useState(false)

  function rememberDismissal() {
    setIsDismissed(true)
  }

  function showAgain() {
    setIsDismissed(false)
  }

  return (
    <ShowcaseSheet view={String(isDismissed)}>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      {isDismissed == false && (
        <NoticeBar
          closeLabel={copy.closeLabel}
          entrance="none"
          icon="info"
          message={copy.showcaseNotice}
          onClose={rememberDismissal}
          variant="info"
        />
      )}

      <View style={looks.visit}>
        <Text style={looks.label}>{copy.showcaseVisit}</Text>
        <Text style={looks.line}>{copy.showcaseVisitTime}</Text>
      </View>

      {isDismissed && (
        <Button
          entrance="none"
          label={copy.showcaseAgain}
          onPress={showAgain}
          variant="outline"
        />
      )}
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  visit: {
    gap: 2,
  },
  label: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})

import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { NoticeBar } from 'touchmade/notice-bar'

import copy from '@/copy/notice-bar.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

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

      <View style={styles.visit}>
        <Text style={styles.label}>{copy.showcaseVisit}</Text>
        <Text style={styles.line}>{copy.showcaseVisitTime}</Text>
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

const styles = StyleSheet.create({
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

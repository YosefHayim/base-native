import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { IntervalTimer } from 'touchmade/interval-timer'

import copy from '@/copy/interval-timer.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

// Stopped in the second round, so the page shows it at work.
const SECOND_ROUND = { seconds: 82, startedAt: null }

export function IntervalTimerShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <IntervalTimer defaultValue={SECOND_ROUND} entrance="none" />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  words: {
    gap: 2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
})

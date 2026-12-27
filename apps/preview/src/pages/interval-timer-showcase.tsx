import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { IntervalTimer } from 'touchmade/interval-timer'

import copy from '@/copy/interval-timer.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

// Stopped in the second round, so the page shows it at work.
const SECOND_ROUND = { seconds: 82, startedAt: null }

export function IntervalTimerShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <IntervalTimer defaultValue={SECOND_ROUND} entrance="none" />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  words: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
})

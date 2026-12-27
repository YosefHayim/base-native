import { design } from 'base-native/design'
import { RunSplits } from 'base-native/run-splits'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/run-splits.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'
import { LAKE_RUN } from '@/pages/run-splits-run'

export function RunSplitsShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseDate}</Text>
      </View>

      <RunSplits entrance="none" points={LAKE_RUN} />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  words: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})

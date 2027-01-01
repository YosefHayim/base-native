import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { RunSplits } from 'touchmade/run-splits'

import copy from '@/copy/run-splits.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { LAKE_RUN } from '@/examples/maps-and-places/run-splits-run'

export function RunSplitsShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.line}>{copy.showcaseDate}</Text>
      </View>

      <RunSplits entrance="none" points={LAKE_RUN} />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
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

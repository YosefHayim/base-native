import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  ScrollProgress,
  ScrollProgressGroup,
  ScrollProgressView,
} from 'touchmade/scroll-progress'
import { Text } from 'touchmade/text'

import copy from '@/copy/scroll-progress.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { Recipe } from '@/examples/navigation/scroll-progress-recipe'

export function ScrollProgressShowcase() {
  return (
    <ShowcaseSheet>
      <ScrollProgressGroup>
        <View style={styles.head}>
          <Text style={styles.title}>{copy.showcaseTitle}</Text>
          <ScrollProgress entrance="none" variant="ring" />
        </View>

        <ScrollProgress entrance="none" style={styles.line} />

        <ScrollProgressView
          contentStyle={styles.text}
          label={copy.showcaseLabel}
          style={styles.window}
        >
          <Recipe />
        </ScrollProgressView>
      </ScrollProgressGroup>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.5,
    lineHeight: 28,
  },
  line: {
    marginTop: 14,
  },
  // Down to the edge of the sheet, where the text goes on.
  window: {
    height: 400,
    marginTop: 8,
    marginBottom: -24,
  },
  text: {
    paddingTop: 12,
    paddingBottom: 28,
  },
})

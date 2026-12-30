import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Flashcards } from 'touchmade/flashcards'

import copy from '@/copy/flashcards.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function FlashcardsShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <Flashcards cards={copy.showcaseCards} entrance="none" />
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

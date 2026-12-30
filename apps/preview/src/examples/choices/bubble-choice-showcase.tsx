import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { BubbleChoice } from 'touchmade/bubble-choice'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/bubble-choice.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function BubbleChoiceShowcase() {
  const [interests, setInterests] = useState(['sea', 'music'])

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <BubbleChoice
        choices={copy.interests}
        entrance="none"
        label={copy.showcaseLabel}
        limit={3}
        value={interests}
        onValueChange={setInterests}
      />

      <Button
        disabled={interests.length == 0}
        entrance="none"
        label={copy.showcaseButton}
        size="lg"
        onPress={stayHere}
      />
    </ShowcaseSheet>
  )
}

function stayHere() {}

const styles = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})

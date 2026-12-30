import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { IndexBar } from 'touchmade/index-bar'

import copy from '@/copy/index-bar.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function IndexBarShowcase() {
  const [letter, setLetter] = useState('A')

  const showing = `${copy.showcaseShowing} ${letter}. ${copy.showcaseLine}`

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{showing}</Text>
      </View>

      <IndexBar
        entrance="none"
        groups={copy.showcaseGroups}
        value={letter}
        onValueChange={setLetter}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  words: {
    gap: 6,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
})

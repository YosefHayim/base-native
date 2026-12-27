import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { IndexBar } from 'touchmade/index-bar'

import copy from '@/copy/index-bar.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function IndexBarShowcase() {
  const [letter, setLetter] = useState('A')

  const showing = `${copy.showcaseShowing} ${letter}. ${copy.showcaseLine}`

  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{showing}</Text>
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

const looks = StyleSheet.create({
  words: {
    gap: 6,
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

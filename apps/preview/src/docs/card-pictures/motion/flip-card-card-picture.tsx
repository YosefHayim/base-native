import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import { FlipCard } from 'touchmade/flip-card'

import copy from '@/copy/flip-card.json'

export function FlipCardCardPicture() {
  return (
    <FlipCard
      back={<Text style={looks.word}>{copy.sampleBack}</Text>}
      front={<Text style={looks.word}>{copy.sampleFront}</Text>}
      turnLabel={copy.showMeaning}
      turnBackLabel={copy.showWord}
      style={looks.card}
    />
  )
}

const looks = StyleSheet.create({
  card: {
    width: 200,
    alignSelf: 'center',
  },
  word: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
    textAlign: 'center',
  },
})

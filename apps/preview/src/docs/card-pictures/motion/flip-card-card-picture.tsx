import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import { FlipCard } from 'touchmade/flip-card'

import copy from '@/copy/flip-card.json'

export function FlipCardCardPicture() {
  return (
    <FlipCard
      back={<Text style={styles.word}>{copy.sampleBack}</Text>}
      front={<Text style={styles.word}>{copy.sampleFront}</Text>}
      words={{ showBack: copy.showMeaning, showFront: copy.showWord }}
      style={styles.card}
    />
  )
}

const styles = StyleSheet.create({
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

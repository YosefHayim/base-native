import { StyleSheet, View } from 'react-native'
import { RotatingWords } from 'touchmade/rotating-words'

import copy from '@/copy/rotating-words.json'

export function RotatingWordsCardPicture() {
  return (
    <View style={looks.place}>
      <RotatingWords
        align="center"
        sentence={copy.sampleSentence}
        size="md"
        words={copy.sampleWords}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  place: {
    width: 190,
  },
})

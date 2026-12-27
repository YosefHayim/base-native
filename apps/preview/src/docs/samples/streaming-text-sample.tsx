import { design } from 'base-native/design'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/streaming-text.json'

const words = copy.sampleText.split(' ')

// The thumbnail stands still, so it shows one moment of the arrival.
export function StreamingTextSample() {
  return (
    <Text style={looks.words}>
      {words.map(function showWord(word, place) {
        const wordsAfter = words.length - 1 - place
        const inkLook = { opacity: Math.min(0.14 + wordsAfter * 0.14, 1) }

        return (
          <Text key={word} style={inkLook}>
            {`${word} `}
          </Text>
        )
      })}
    </Text>
  )
}

const looks = StyleSheet.create({
  words: {
    width: 190,
    alignSelf: 'center',
    color: design.foreground,
    fontSize: 16,
    lineHeight: 25,
  },
})

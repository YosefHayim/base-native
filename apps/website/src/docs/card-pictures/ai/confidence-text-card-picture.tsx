import { StyleSheet } from 'react-native'
import { type ConfidencePart, ConfidenceText } from 'touchmade/confidence-text'

import copy from '@/copy/confidence-text.json'

const answer: ConfidencePart[] = [
  { text: copy.sampleStart },
  { ...copy.sampleTime, confidence: 'unsure' },
  { text: copy.sampleMiddle },
  { ...copy.samplePier, confidence: 'guess' },
  { text: copy.end },
]

export function ConfidenceTextCardPicture() {
  return (
    <ConfidenceText
      filter={false}
      parts={answer}
      size="lg"
      style={styles.answer}
    />
  )
}

const styles = StyleSheet.create({
  answer: {
    width: 210,
    alignSelf: 'center',
  },
})

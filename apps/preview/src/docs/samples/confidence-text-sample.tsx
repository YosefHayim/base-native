import {
  type ConfidencePart,
  ConfidenceText,
} from 'base-native/confidence-text'
import { StyleSheet } from 'react-native'

import copy from '@/copy/confidence-text.json'

const answer: ConfidencePart[] = [
  { text: copy.sampleStart },
  { ...copy.sampleTime, confidence: 'unsure' },
  { text: copy.sampleMiddle },
  { ...copy.samplePier, confidence: 'guess' },
  { text: copy.end },
]

export function ConfidenceTextSample() {
  return (
    <ConfidenceText
      filter={false}
      parts={answer}
      size="lg"
      style={looks.answer}
    />
  )
}

const looks = StyleSheet.create({
  answer: {
    width: 210,
    alignSelf: 'center',
  },
})

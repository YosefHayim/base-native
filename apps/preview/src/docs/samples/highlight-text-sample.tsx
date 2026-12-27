import { HighlightText } from 'base-native/highlight-text'
import { StyleSheet } from 'react-native'

import copy from '@/copy/highlight-text.json'

export function HighlightTextSample() {
  return (
    <HighlightText
      search={copy.sampleSearch}
      style={looks.words}
      text={copy.sampleText}
    />
  )
}

const looks = StyleSheet.create({
  words: {
    fontSize: 17,
    lineHeight: 26,
    fontWeight: '500',
    textAlign: 'center',
  },
})

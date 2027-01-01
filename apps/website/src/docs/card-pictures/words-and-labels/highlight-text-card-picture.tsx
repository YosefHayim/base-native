import { StyleSheet } from 'react-native'
import { HighlightText } from 'touchmade/highlight-text'

import copy from '@/copy/highlight-text.json'

export function HighlightTextCardPicture() {
  return (
    <HighlightText
      search={copy.sampleSearch}
      style={styles.words}
      text={copy.sampleText}
    />
  )
}

const styles = StyleSheet.create({
  words: {
    fontSize: 17,
    lineHeight: 26,
    fontWeight: '500',
    textAlign: 'center',
  },
})

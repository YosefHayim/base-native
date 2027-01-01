import { StyleSheet } from 'react-native'
import { TrendLine } from 'touchmade/trend-line'

import copy from './words.json'

export function TrendLineCardPicture() {
  return (
    <TrendLine
      amounts={copy.sampleAmounts}
      label={copy.sampleLabel}
      size="lg"
      style={styles.middle}
    />
  )
}

const styles = StyleSheet.create({
  middle: {
    alignSelf: 'center',
  },
})

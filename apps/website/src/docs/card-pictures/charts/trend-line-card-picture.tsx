import { StyleSheet } from 'react-native'
import { TrendLine } from 'touchmade/trend-line'

import copy from '@/copy/trend-line.json'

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

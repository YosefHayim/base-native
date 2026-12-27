import { TrendLine } from 'base-native/trend-line'
import { StyleSheet } from 'react-native'

import copy from '@/copy/trend-line.json'

export function TrendLineSample() {
  return (
    <TrendLine
      amounts={copy.sampleAmounts}
      label={copy.sampleLabel}
      size="lg"
      style={looks.middle}
    />
  )
}

const looks = StyleSheet.create({
  middle: {
    alignSelf: 'center',
  },
})

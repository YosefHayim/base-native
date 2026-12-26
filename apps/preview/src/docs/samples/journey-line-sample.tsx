import { JourneyLine } from 'base-native/journey-line'
import { StyleSheet } from 'react-native'

import copy from '@/copy/journey-line.json'

export function JourneyLineSample() {
  return (
    <JourneyLine
      layout="horizontal"
      now={780}
      stops={copy.parcelStops}
      style={looks.sample}
    />
  )
}

const looks = StyleSheet.create({
  sample: {
    width: 200,
    alignSelf: 'center',
  },
})

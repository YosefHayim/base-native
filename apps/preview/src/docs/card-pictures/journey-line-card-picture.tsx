import { StyleSheet } from 'react-native'
import { JourneyLine } from 'touchmade/journey-line'

import copy from '@/copy/journey-line.json'

export function JourneyLineCardPicture() {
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

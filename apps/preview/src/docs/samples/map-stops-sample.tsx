import { MapStops } from 'base-native/map-stops'
import { StyleSheet } from 'react-native'

import copy from '@/copy/map-stops.json'
import { readWalkingMinutes, renderTown } from '@/pages/map-stops-town'

const HALF_PAST_NINE = 570

export function MapStopsSample() {
  return (
    <MapStops
      defaultStops={copy.stops}
      defaultValue="market"
      entrance="none"
      readTravelMinutes={readWalkingMinutes}
      startsAt={HALF_PAST_NINE}
      style={looks.map}
    >
      {renderTown}
    </MapStops>
  )
}

const looks = StyleSheet.create({
  map: {
    width: 220,
    height: 250,
    alignSelf: 'center',
  },
})

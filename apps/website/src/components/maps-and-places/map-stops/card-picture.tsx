import { StyleSheet } from 'react-native'
import { MapStops } from 'touchmade/map-stops'
import { readWalkingMinutes, renderTown } from './town'
import copy from './words.json'

const HALF_PAST_NINE = 570

export function MapStopsCardPicture() {
  return (
    <MapStops
      defaultStops={copy.stops}
      defaultValue="market"
      entrance="none"
      readTravelMinutes={readWalkingMinutes}
      startsAt={HALF_PAST_NINE}
      style={styles.map}
    >
      {renderTown}
    </MapStops>
  )
}

const styles = StyleSheet.create({
  map: {
    width: 220,
    height: 250,
    alignSelf: 'center',
  },
})

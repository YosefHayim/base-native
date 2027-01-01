import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { type MapStop, MapStops } from 'touchmade/map-stops'
import { Text } from 'touchmade/text'

import copy from '@/copy/map-stops.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'
import {
  createWalk,
  startFromYou,
} from '@/examples/maps-and-places/map-stops-around-you'
import {
  createTownAround,
  readWalkingMinutes,
  renderTown,
} from '@/examples/maps-and-places/map-stops-town'
import { writeDistance } from '@/place/geography'
import { useMyPlace } from '@/place/my-place'
import type { RememberedPlace } from '@/place/remembered-place'
import { UseMyLocation } from '@/place/use-my-location'

const HALF_PAST_NINE = 570

export function MapStopsShowcase() {
  const { place } = useMyPlace()
  const [stops, setStops] = useState<MapStop[]>(copy.stops)
  const trip = planTrip(stops, place)

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <ShowcaseTitle>{trip.title}</ShowcaseTitle>
        <Text style={styles.line}>{trip.line}</Text>
      </View>

      <UseMyLocation reason={copy.placeReason} />

      <MapStops
        defaultOpen
        entrance="none"
        onStopsChange={setStops}
        readTravelMinutes={trip.readTravelMinutes}
        startsAt={HALF_PAST_NINE}
        stops={trip.stops}
        style={styles.map}
      >
        {trip.renderMap}
      </MapStops>
    </ShowcaseSheet>
  )
}

function planTrip(stops: MapStop[], place: RememberedPlace | null) {
  if (place == null) {
    return {
      title: copy.showcaseTitle,
      line: copy.showcaseLine,
      stops,
      readTravelMinutes: readWalkingMinutes,
      renderMap: renderTown,
    }
  }

  const walk = createWalk(place)
  const meters = walk.measureMeters(stops)

  return {
    title: copy.aroundYouTitle,
    line: `${copy.aroundYouLine}, ${writeDistance(meters)}`,
    stops: startFromYou(stops),
    readTravelMinutes: walk.readMinutes,
    renderMap: createTownAround(place),
  }
}

const styles = StyleSheet.create({
  words: {
    gap: 2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  // The map comes closer to the edge than the words, so its rows fit a phone.
  map: {
    width: 'auto',
    height: 580,
    marginHorizontal: -14,
    marginBottom: -14,
  },
})

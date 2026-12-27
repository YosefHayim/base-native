import { design } from 'base-native/design'
import { MapStops } from 'base-native/map-stops'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/map-stops.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'
import { readWalkingMinutes, renderTown } from '@/pages/map-stops-town'

const HALF_PAST_NINE = 570

export function MapStopsShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <MapStops
        defaultOpen
        defaultStops={copy.stops}
        entrance="none"
        readTravelMinutes={readWalkingMinutes}
        startsAt={HALF_PAST_NINE}
        style={looks.map}
      >
        {renderTown}
      </MapStops>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  words: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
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

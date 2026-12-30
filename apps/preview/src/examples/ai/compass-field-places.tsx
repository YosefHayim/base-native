import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { ChipGroup } from 'touchmade/chip-group'
import { CompassField } from 'touchmade/compass-field'
import { design } from 'touchmade/design'
import { Text } from 'touchmade/text'

import copy from '@/copy/compass-field.json'
import {
  measureMeters,
  nameDirection,
  type Place,
  readDirection,
  writeDistance,
} from '@/place/geography'
import { useMyPlace } from '@/place/my-place'
import { UseMyLocation } from '@/place/use-my-location'

interface City extends Place {
  value: string
  label: string
}

const LISBON = { latitude: 38.714, longitude: -9.139 }
const TOKYO = {
  value: 'tokyo',
  label: 'Tokyo',
  latitude: 35.681,
  longitude: 139.767,
}

const cities: readonly City[] = [
  TOKYO,
  { value: 'paris', label: 'Paris', latitude: 48.857, longitude: 2.352 },
  {
    value: 'new-york',
    label: 'New York',
    latitude: 40.713,
    longitude: -74.006,
  },
  { value: 'rio', label: 'Rio', latitude: -22.907, longitude: -43.173 },
]

// All needles turn to a real city, the shortest way around the earth.
export function CompassFieldPlaces() {
  const { place } = useMyPlace()
  const [cityName, setCityName] = useState(TOKYO.value)

  const start = place ?? LISBON
  const city = cities.find(function isChosen({ value }) {
    return value == cityName
  })
  const shownCity = city ?? TOKYO
  const degrees = readDirection(start, shownCity)
  const distance = writeDistance(measureMeters(start, shownCity))

  return (
    <View style={styles.places}>
      <UseMyLocation reason={copy.placeReason} />

      <ChipGroup
        chips={cities}
        entrance="none"
        label={copy.placeCities}
        onValueChange={setCityName}
        showLabel={false}
        size="sm"
        type="single"
        value={cityName}
      />

      <CompassField
        words={{ tapToTalk: `${copy.placeAsk} ${shownCity.label}` }}
        pointsTo={degrees}
        showLabel={false}
        size="lg"
      />

      <View accessibilityLiveRegion="polite" style={styles.words}>
        <Text style={styles.distance}>{distance}</Text>
        <Text style={styles.line}>
          {`${shownCity.label} is ${nameDirection(degrees)} of `}
          {place == null && copy.placeInvented}
          {place != null && copy.placeYou}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  places: {
    width: '100%',
    maxWidth: 320,
    gap: 24,
  },
  words: {
    alignItems: 'center',
    gap: 2,
  },
  distance: {
    color: design.foreground,
    fontSize: 26,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.6,
    lineHeight: 32,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 20,
  },
})

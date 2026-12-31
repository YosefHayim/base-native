import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { LocationPickerPin } from 'touchmade/parts/location-picker-pin'
import { Text } from 'touchmade/text'

import copy from '@/copy/location-picker.json'
import { START_POINT } from '@/examples/maps-and-places/location-picker-streets'
import { TownMap } from '@/examples/maps-and-places/location-picker-town'

// A still picture: the pin above the street it is about to land on.
export function LocationPickerCardPicture() {
  return (
    <View style={styles.card}>
      <View style={styles.map}>
        <TownMap
          onMoveEnd={stayStill}
          onMoveStart={stayStill}
          point={START_POINT}
        />
        <View style={styles.pin}>
          <LocationPickerPin lifted />
        </View>
      </View>

      <View style={styles.words}>
        <Text numberOfLines={1} style={styles.street}>
          {copy.sampleStreet}
        </Text>
        <Text numberOfLines={1} style={styles.city}>
          {copy.sampleCity}
        </Text>
      </View>
    </View>
  )
}

function stayStill() {}

const styles = StyleSheet.create({
  card: {
    width: 210,
    height: 210,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusExtraLarge,
    backgroundColor: design.background,
  },
  map: {
    flex: 1,
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  pin: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 34,
  },
  words: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 1,
  },
  street: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  city: {
    color: design.mutedForeground,
    fontSize: 12,
  },
})

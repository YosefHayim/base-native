import { StyleSheet } from 'react-native'
import { PlacesMap } from 'touchmade/places-map'

import copy from '@/copy/places-map.json'

const EUROPE = { latitude: 52, longitude: 2, zoom: 2.6 }

export function PlacesMapCardPicture() {
  return (
    <PlacesMap
      defaultView={EUROPE}
      entrance="none"
      places={copy.lighthouses}
      style={styles.map}
    />
  )
}

const styles = StyleSheet.create({
  map: {
    width: 230,
    height: 230,
    alignSelf: 'center',
  },
})

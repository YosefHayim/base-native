import { StyleSheet } from 'react-native'
import { DotGlobe } from 'touchmade/dot-globe'

import copy from '@/copy/dot-globe.json'

export function DotGlobeCardPicture() {
  return (
    <DotGlobe
      arcs={copy.parcels}
      entrance="none"
      places={copy.cities}
      style={styles.globe}
    />
  )
}

const styles = StyleSheet.create({
  globe: {
    width: 230,
    height: 250,
    alignSelf: 'center',
  },
})

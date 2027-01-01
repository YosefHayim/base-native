import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { Marker, MarkerContent, MarkerIcon } from 'touchmade/marker'

import copy from '@/copy/marker.json'

export function MarkerCardPicture() {
  return (
    <View style={styles.plate}>
      <Marker entrance="none">
        <MarkerIcon>
          <View style={styles.iconDot} />
        </MarkerIcon>
        <MarkerContent>{copy.defaultLabel}</MarkerContent>
      </Marker>
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
  iconDot: {
    width: design.switchThumbSmall,
    height: design.switchThumbSmall,
    borderRadius: design.radiusMedium,
    backgroundColor: design.mutedForeground,
  },
})

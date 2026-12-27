import { design } from 'base-native/design'
import { Marker, MarkerContent, MarkerIcon } from 'base-native/marker'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/marker.json'

export function MarkerSample() {
  return (
    <View style={looks.plate}>
      <Marker entrance="none">
        <MarkerIcon>
          <View style={looks.iconDot} />
        </MarkerIcon>
        <MarkerContent>{copy.defaultLabel}</MarkerContent>
      </Marker>
    </View>
  )
}

const looks = StyleSheet.create({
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

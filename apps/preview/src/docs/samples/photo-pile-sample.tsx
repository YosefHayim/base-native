import { PhotoPile } from 'base-native/photo-pile'
import { StyleSheet, View } from 'react-native'

import { MADEIRA_PHOTOS } from '@/pages/photo-pile-showcase'

const samplePhotos = MADEIRA_PHOTOS.slice(2)

export function PhotoPileSample() {
  return (
    <View style={looks.sample}>
      <PhotoPile defaultSpread items={samplePhotos} size="sm" />
    </View>
  )
}

const looks = StyleSheet.create({
  // The pile keeps room above and below for an open photo, not needed here.
  sample: {
    width: 220,
    height: 150,
    justifyContent: 'center',
    alignSelf: 'center',
    overflow: 'hidden',
  },
})

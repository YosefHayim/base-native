import { StyleSheet, View } from 'react-native'
import { PhotoPile } from 'touchmade/photo-pile'

import { MADEIRA_PHOTOS } from '@/examples/play/photo-pile-showcase'

const samplePhotos = MADEIRA_PHOTOS.slice(2)

export function PhotoPileCardPicture() {
  return (
    <View style={styles.sample}>
      <PhotoPile defaultSpread items={samplePhotos} size="sm" />
    </View>
  )
}

const styles = StyleSheet.create({
  // The pile keeps room above and below for an open photo, not needed here.
  sample: {
    width: 220,
    height: 150,
    justifyContent: 'center',
    alignSelf: 'center',
    overflow: 'hidden',
  },
})

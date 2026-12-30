import { StyleSheet, View } from 'react-native'
import { DevelopingPhoto } from 'touchmade/developing-photo'

import copy from '@/copy/developing-photo.json'
import { LighthousePicture } from '@/examples/play/developing-photo-lighthouse'

export function DevelopingPhotoCardPicture() {
  return (
    <View style={styles.place}>
      <DevelopingPhoto
        label={copy.pictureLabel}
        progress={0.6}
        size="sm"
        style={styles.print}
      >
        <LighthousePicture />
      </DevelopingPhoto>
    </View>
  )
}

const styles = StyleSheet.create({
  place: {
    alignItems: 'center',
  },
  print: {
    width: 148,
    transform: [{ rotate: '-3deg' }],
  },
})

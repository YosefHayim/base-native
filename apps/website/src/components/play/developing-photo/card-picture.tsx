import { StyleSheet, View } from 'react-native'
import { DevelopingPhoto } from 'touchmade/developing-photo'
import { LighthousePicture } from './lighthouse'
import copy from './words.json'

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

import { DevelopingPhoto } from 'base-native/developing-photo'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/developing-photo.json'
import { LighthousePicture } from '@/pages/developing-photo-lighthouse'

export function DevelopingPhotoSample() {
  return (
    <View style={looks.place}>
      <DevelopingPhoto
        label={copy.pictureLabel}
        progress={0.6}
        size="sm"
        style={looks.print}
      >
        <LighthousePicture />
      </DevelopingPhoto>
    </View>
  )
}

const looks = StyleSheet.create({
  place: {
    alignItems: 'center',
  },
  print: {
    width: 148,
    transform: [{ rotate: '-3deg' }],
  },
})

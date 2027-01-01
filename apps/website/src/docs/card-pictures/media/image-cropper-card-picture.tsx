import { StyleSheet } from 'react-native'
import { ImageCropper } from 'touchmade/image-cropper'

import copy from '@/copy/image-cropper.json'
import {
  RIDGE_PHOTO_RATIO,
  RidgePhoto,
} from '@/examples/media/image-cropper-photo'

export function ImageCropperCardPicture() {
  return (
    <ImageCropper
      defaultValue={copy.sampleCrop}
      photoRatio={RIDGE_PHOTO_RATIO}
      picture={<RidgePhoto />}
      shape="circle"
      style={styles.cropper}
      tools={false}
    />
  )
}

const styles = StyleSheet.create({
  cropper: {
    width: 184,
    alignSelf: 'center',
  },
})

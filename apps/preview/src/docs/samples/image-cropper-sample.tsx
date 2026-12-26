import { ImageCropper } from 'base-native/image-cropper'
import { StyleSheet } from 'react-native'

import copy from '@/copy/image-cropper.json'
import { RIDGE_PHOTO_RATIO, RidgePhoto } from '@/pages/image-cropper-photo'

export function ImageCropperSample() {
  return (
    <ImageCropper
      defaultValue={copy.sampleCrop}
      photoRatio={RIDGE_PHOTO_RATIO}
      picture={<RidgePhoto />}
      shape="circle"
      style={looks.cropper}
      tools={false}
    />
  )
}

const looks = StyleSheet.create({
  cropper: {
    width: 184,
    alignSelf: 'center',
  },
})

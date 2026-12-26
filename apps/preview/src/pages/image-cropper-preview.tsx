import { CroppedImage, ImageCropper } from 'base-native/image-cropper'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/image-cropper.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { RIDGE_PHOTO_RATIO, RidgePhoto } from '@/pages/image-cropper-photo'

export function ImageCropperPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.frameNote} title={copy.frameTitle}>
        <SampleCase api={copy.wideApi} name={copy.wideName} span="half">
          <ImageCropper
            defaultValue={copy.wideCrop}
            photoRatio={RIDGE_PHOTO_RATIO}
            picture={<RidgePhoto />}
            ratio={16 / 9}
          />
        </SampleCase>

        <SampleCase api={copy.tallApi} name={copy.tallName} span="half">
          <ImageCropper
            defaultValue={copy.tallCrop}
            photoRatio={RIDGE_PHOTO_RATIO}
            picture={<RidgePhoto />}
            ratio={4 / 5}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.useNote} title={copy.useTitle}>
        <SampleCase api={copy.previewApi} name={copy.previewName} span="half">
          <CoverWithPreview />
        </SampleCase>

        <SampleCase api={copy.addressApi} name={copy.addressName} span="half">
          <ImageCropper source={{ uri: copy.photoAddress }} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function CoverWithPreview() {
  const [crop, setCrop] = useState(copy.coverCrop)

  return (
    <View style={looks.pair}>
      <ImageCropper
        onValueChange={setCrop}
        photoRatio={RIDGE_PHOTO_RATIO}
        picture={<RidgePhoto />}
        tools={false}
        value={crop}
      />
      <View style={looks.sizes}>
        <CroppedImage
          label={copy.coverLarge}
          photoRatio={RIDGE_PHOTO_RATIO}
          picture={<RidgePhoto />}
          style={looks.large}
          value={crop}
        />
        <CroppedImage
          photoRatio={RIDGE_PHOTO_RATIO}
          picture={<RidgePhoto />}
          style={looks.medium}
          value={crop}
        />
        <CroppedImage
          photoRatio={RIDGE_PHOTO_RATIO}
          picture={<RidgePhoto />}
          shape="circle"
          style={looks.small}
          value={crop}
        />
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  pair: {
    width: '100%',
    gap: 16,
  },
  sizes: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  large: {
    width: 88,
    borderRadius: 14,
  },
  medium: {
    width: 56,
    borderRadius: 10,
  },
  small: {
    width: 32,
  },
})

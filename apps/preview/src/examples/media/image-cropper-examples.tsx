import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { CroppedImage, ImageCropper } from 'touchmade/image-cropper'

import copy from '@/copy/image-cropper.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import {
  RIDGE_PHOTO_RATIO,
  RidgePhoto,
} from '@/examples/media/image-cropper-photo'

export function ImageCropperExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.frameNote} title={copy.frameTitle}>
        <ExampleCase api={copy.wideApi} name={copy.wideName} span="half">
          <ImageCropper
            defaultValue={copy.wideCrop}
            photoRatio={RIDGE_PHOTO_RATIO}
            picture={<RidgePhoto />}
            ratio={16 / 9}
          />
        </ExampleCase>

        <ExampleCase api={copy.tallApi} name={copy.tallName} span="half">
          <ImageCropper
            defaultValue={copy.tallCrop}
            photoRatio={RIDGE_PHOTO_RATIO}
            picture={<RidgePhoto />}
            ratio={4 / 5}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.useNote} title={copy.useTitle}>
        <ExampleCase api={copy.previewApi} name={copy.previewName} span="half">
          <CoverWithPreview />
        </ExampleCase>

        <ExampleCase api={copy.addressApi} name={copy.addressName} span="half">
          <ImageCropper source={{ uri: copy.photoAddress }} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function CoverWithPreview() {
  const [crop, setCrop] = useState(copy.coverCrop)

  return (
    <View style={styles.pair}>
      <ImageCropper
        onValueChange={setCrop}
        photoRatio={RIDGE_PHOTO_RATIO}
        picture={<RidgePhoto />}
        tools={false}
        value={crop}
      />
      <View style={styles.sizes}>
        <CroppedImage
          label={copy.coverLarge}
          photoRatio={RIDGE_PHOTO_RATIO}
          picture={<RidgePhoto />}
          style={styles.large}
          value={crop}
        />
        <CroppedImage
          photoRatio={RIDGE_PHOTO_RATIO}
          picture={<RidgePhoto />}
          style={styles.medium}
          value={crop}
        />
        <CroppedImage
          photoRatio={RIDGE_PHOTO_RATIO}
          picture={<RidgePhoto />}
          shape="circle"
          style={styles.small}
          value={crop}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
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

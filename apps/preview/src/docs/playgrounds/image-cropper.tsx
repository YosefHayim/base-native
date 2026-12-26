import { ImageCropper } from 'base-native/image-cropper'

import copy from '@/copy/image-cropper.json'

import { createPlayground } from '../playground-section/playground'

export const imageCropperPlayground = createPlayground({
  control: ImageCropper,
  apiRows: copy.api,
  importsByPath: {
    'base-native/image-cropper': { ImageCropper },
  },
  start: <ImageCropper />,
})

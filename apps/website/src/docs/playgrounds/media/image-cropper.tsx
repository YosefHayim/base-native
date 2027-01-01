import { ImageCropper } from 'touchmade/image-cropper'

import copy from '@/copy/image-cropper.json'

import { createPlayground } from '@/docs/playground-section/playground'

const cropperWidth = { width: 300, maxWidth: '100%' } as const

export const imageCropperPlayground = createPlayground({
  control: ImageCropper,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/image-cropper': { ImageCropper },
  },
  start: (
    <ImageCropper
      maxZoom={4}
      ratio={1}
      source={{ uri: copy.photoAddress }}
      style={cropperWidth}
    />
  ),
  leavesOut: ['photoRatio'],
  kinds: {
    maxZoom: { type: 'number', least: 2, most: 8, step: 1 },
    ratio: { type: 'number', least: 0.5, most: 2, step: 0.25 },
  },
})

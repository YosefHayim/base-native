import { ImagePicker } from 'touchmade/image-picker'

import copy from '@/copy/image-picker.json'

import { ClippedSample } from './clipped-sample'

export function ImagePickerSample() {
  return (
    <ClippedSample>
      <ImagePicker
        defaultTool="light"
        entrance="none"
        ratio={16 / 9}
        source={{ uri: copy.forest.uri }}
      />
    </ClippedSample>
  )
}

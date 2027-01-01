import { ImagePicker } from 'touchmade/image-picker'

import copy from '@/copy/image-picker.json'

import { ClippedCardPicture } from '@/docs/card-pictures/clipped-card-picture'

export function ImagePickerCardPicture() {
  return (
    <ClippedCardPicture>
      <ImagePicker
        defaultTool="light"
        entrance="none"
        ratio={16 / 9}
        source={{ uri: copy.forest.uri }}
      />
    </ClippedCardPicture>
  )
}

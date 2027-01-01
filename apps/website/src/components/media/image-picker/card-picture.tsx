import { ImagePicker } from 'touchmade/image-picker'
import { ClippedCardPicture } from '@/docs/card-pictures/clipped-card-picture'
import copy from './words.json'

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

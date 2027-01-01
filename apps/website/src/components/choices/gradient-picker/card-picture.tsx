import { type Gradient, GradientPicker } from 'touchmade/gradient-picker'
import { ClippedCardPicture } from '@/docs/card-pictures/clipped-card-picture'
import copy from './words.json'

const evening: Gradient = { shape: 'straight', ...copy.evening }

export function GradientPickerCardPicture() {
  return (
    <ClippedCardPicture>
      <GradientPicker
        colors={copy.colors}
        defaultValue={evening}
        entrance="none"
      />
    </ClippedCardPicture>
  )
}

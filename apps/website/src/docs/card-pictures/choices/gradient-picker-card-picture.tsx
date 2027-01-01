import { type Gradient, GradientPicker } from 'touchmade/gradient-picker'

import copy from '@/copy/gradient-picker.json'

import { ClippedCardPicture } from '@/docs/card-pictures/clipped-card-picture'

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

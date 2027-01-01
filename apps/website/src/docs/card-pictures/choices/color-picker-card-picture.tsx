import {
  ColorPicker,
  ColorPickerField,
  ColorPickerHueSlider,
} from 'touchmade/color-picker'

import copy from '@/copy/color-picker.json'

import { ClippedCardPicture } from '@/docs/card-pictures/clipped-card-picture'

export function ColorPickerCardPicture() {
  return (
    <ClippedCardPicture cardPictureWidth={colorPickerWidth}>
      <ColorPicker
        entrance="none"
        defaultValue={copy.lampSwatch.name}
        swatches={lampSwatches}
      >
        <ColorPickerField />
        <ColorPickerHueSlider label={copy.hueLabel} />
      </ColorPicker>
    </ClippedCardPicture>
  )
}

const colorPickerWidth = 320
const lampSwatches = [copy.lampSwatch]

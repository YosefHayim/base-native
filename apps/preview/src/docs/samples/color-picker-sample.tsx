import {
  ColorPicker,
  ColorPickerField,
  ColorPickerHueSlider,
} from 'touchmade/color-picker'

import copy from '@/copy/color-picker.json'

import { ClippedSample } from './clipped-sample'

export function ColorPickerSample() {
  return (
    <ClippedSample sampleWidth={colorPickerWidth}>
      <ColorPicker
        entrance="none"
        defaultValue={copy.lampSwatch.name}
        swatches={lampSwatches}
      >
        <ColorPickerField />
        <ColorPickerHueSlider label={copy.hueLabel} />
      </ColorPicker>
    </ClippedSample>
  )
}

const colorPickerWidth = 320
const lampSwatches = [copy.lampSwatch]

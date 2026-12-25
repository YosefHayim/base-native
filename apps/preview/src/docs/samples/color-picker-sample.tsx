import {
  ColorPicker,
  ColorPickerField,
  ColorPickerHueSlider,
} from 'base-native/color-picker'

import copy from '@/copy/color-picker.json'

import { ClippedSample } from './clipped-sample'

export function ColorPickerSample() {
  return (
    <ClippedSample sampleWidth={colorPickerWidth}>
      <ColorPicker
        entrance="none"
        startingName={copy.fieldSwatch.name}
        swatches={fieldSwatches}
      >
        <ColorPickerField />
        <ColorPickerHueSlider label={copy.hueLabel} />
      </ColorPicker>
    </ClippedSample>
  )
}

const colorPickerWidth = 320
const fieldSwatches = [copy.fieldSwatch]

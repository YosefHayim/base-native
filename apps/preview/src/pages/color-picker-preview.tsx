import {
  ColorPicker,
  ColorPickerAlphaSlider,
  ColorPickerField,
  ColorPickerFormats,
  ColorPickerHueSlider,
  ColorPickerReadout,
} from 'base-native/color-picker'

import copy from '@/copy/color-picker.json'

const formatLabels = {
  hex: copy.hexFormat,
  rgb: copy.rgbFormat,
  hsl: copy.hslFormat,
}

export function ColorPickerPreview() {
  return (
    <ColorPicker
      startingName={copy.fieldSwatch.name}
      swatches={[copy.fieldSwatch]}
    >
      <ColorPickerField />
      <ColorPickerHueSlider label={copy.hueLabel} />
      <ColorPickerAlphaSlider label={copy.alphaLabel} />
      <ColorPickerFormats labels={formatLabels} />
      <ColorPickerReadout label={copy.colorLabel} />
    </ColorPicker>
  )
}

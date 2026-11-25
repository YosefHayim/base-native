import {
  ColorPicker,
  ColorPickerAlphaSlider,
  ColorPickerField,
  ColorPickerFormats,
  ColorPickerHueSlider,
  ColorPickerReadout,
} from 'base-native/color-picker'
import { theme } from 'base-native/theme'

import copy from '@/copy/color-picker.json'

import { FittedSample } from './sample-frame'

export function ColorPickerSample() {
  return (
    <FittedSample
      sampleHeight={colorPickerSampleHeight}
      sampleWidth={colorPickerSampleWidth}
    >
      <ColorPicker
        entrance="none"
        startingName={copy.fieldSwatch.name}
        swatches={fieldSwatches}
      >
        <ColorPickerField />
        <ColorPickerHueSlider label={copy.hueLabel} />
        <ColorPickerAlphaSlider label={copy.alphaLabel} />
        <ColorPickerFormats labels={formatLabels} />
        <ColorPickerReadout label={copy.colorLabel} />
      </ColorPicker>
    </FittedSample>
  )
}

const frameBorderWidth = 1
const fieldHeight = 96
const pickerWidth = 320
// 14px copy lays out on an 18px line. 16px copy lays out on a 20px line.
const labelLineHeight = 18
const bodyLineHeight = 20
const sliderBlockHeight = labelLineHeight + theme.captionGap + theme.switchThumb
const formatRowHeight =
  theme.captionGap +
  theme.captionGap +
  frameBorderWidth +
  frameBorderWidth +
  labelLineHeight
const pickerChildCount = 5
const pickerGapCount = pickerChildCount - 1
const colorPickerSampleWidth = pickerWidth
const colorPickerSampleHeight =
  theme.dialogPadding +
  theme.dialogPadding +
  frameBorderWidth +
  frameBorderWidth +
  fieldHeight +
  sliderBlockHeight +
  sliderBlockHeight +
  formatRowHeight +
  bodyLineHeight +
  theme.dialogGap * pickerGapCount

const formatLabels = {
  hex: copy.hexFormat,
  hsl: copy.hslFormat,
  rgb: copy.rgbFormat,
}

const fieldSwatches = [copy.fieldSwatch]

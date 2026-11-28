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

const FRAME_BORDER_WIDTH = 1

// 14px copy lays out on an 18px line. 16px copy lays out on a 20px line.

const sliderBlockHeight = 18 + theme.captionGap + theme.switchThumb
const formatRowHeight =
  theme.captionGap +
  theme.captionGap +
  FRAME_BORDER_WIDTH +
  FRAME_BORDER_WIDTH +
  18

const pickerGapCount = 5 - 1
const colorPickerSampleWidth = 320
const colorPickerSampleHeight =
  theme.dialogPadding +
  theme.dialogPadding +
  FRAME_BORDER_WIDTH +
  FRAME_BORDER_WIDTH +
  96 +
  sliderBlockHeight +
  sliderBlockHeight +
  formatRowHeight +
  20 +
  theme.dialogGap * pickerGapCount

const formatLabels = {
  hex: copy.hexFormat,
  hsl: copy.hslFormat,
  rgb: copy.rgbFormat,
}

const fieldSwatches = [copy.fieldSwatch]

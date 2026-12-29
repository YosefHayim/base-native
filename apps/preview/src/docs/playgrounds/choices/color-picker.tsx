import {
  ColorPicker,
  ColorPickerField,
  ColorPickerHueSlider,
  ColorPickerReadout,
  ColorPickerSwatches,
} from 'touchmade/color-picker'

import copy from '@/copy/color-picker.json'

import { createPlayground } from '@/docs/playground-section/playground'

const swatches = copy.showcaseSwatches.slice(0, 3)

const pickerWidth = { width: 300, maxWidth: '100%' } as const

export const colorPickerPlayground = createPlayground({
  control: ColorPicker,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/color-picker': {
      ColorPicker,
      ColorPickerField,
      ColorPickerHueSlider,
      ColorPickerReadout,
      ColorPickerSwatches,
    },
  },
  start: (
    <ColorPicker
      defaultValue={copy.showcaseStartingName}
      style={pickerWidth}
      swatches={swatches}
    >
      <ColorPickerField />
      <ColorPickerHueSlider label={copy.hueLabel} />
      <ColorPickerSwatches caption={copy.showcaseCaption} />
      <ColorPickerReadout label={copy.colorLabel} />
    </ColorPicker>
  ),
  leavesOut: ['defaultValue'],
  alsoTries: ['ColorPickerSwatches caption', 'ColorPickerHueSlider label'],
})

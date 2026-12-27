import { TapeMeasure } from 'base-native/tape-measure'

import copy from '@/copy/tape-measure.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const tapeWidth = { width: 320, maxWidth: '100%' } as const

export const tapeMeasurePlayground = createPlayground({
  control: TapeMeasure,
  apiRows: copy.api,
  importsByPath: {
    'base-native/tape-measure': { TapeMeasure },
  },
  start: (
    <TapeMeasure
      label={copy.showcaseLabel}
      majorEvery={10}
      max={230}
      min={100}
      step={1}
      style={tapeWidth}
      unitLabel={copy.centimetres}
      value={172}
      onValueChange={changesSetting('value')}
    />
  ),
  kinds: {
    value: { type: 'number', least: 100, most: 230, step: 1 },
    min: { type: 'number', least: 0, most: 150, step: 10 },
    max: { type: 'number', least: 180, most: 300, step: 10 },
    step: { type: 'number', least: 1, most: 5, step: 1 },
    majorEvery: { type: 'number', least: 2, most: 20, step: 2 },
  },
  leavesOut: ['defaultValue'],
})

import { Dial } from 'touchmade/dial'

import copy from '@/copy/dial.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const dialPlayground = createPlayground({
  control: Dial,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/dial': { Dial },
  },
  start: (
    <Dial
      disabled={false}
      label={copy.showcaseLabel}
      max={30}
      min={5}
      size="md"
      step={0.5}
      sweep={270}
      unit={copy.degreeUnit}
      value={21.5}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue', 'format'],
  kinds: {
    value: { type: 'number', least: 5, most: 30, step: 0.5 },
    min: { type: 'number', least: 0, most: 15, step: 5 },
    max: { type: 'number', least: 20, most: 100, step: 5 },
    step: { type: 'number', least: 0.5, most: 5, step: 0.5 },
    sweep: { type: 'number', least: 120, most: 360, step: 30 },
  },
})

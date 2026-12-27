import { RadioTuner } from 'base-native/radio-tuner'

import copy from '@/copy/radio-tuner.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const tunerWidth = { width: 320, maxWidth: '100%' } as const

export const radioTunerPlayground = createPlayground({
  control: RadioTuner,
  apiRows: copy.api,
  importsByPath: {
    'base-native/radio-tuner': { RadioTuner },
  },
  start: (
    <RadioTuner
      label={copy.roastLabel}
      majorEvery={10}
      max={250}
      min={195}
      options={copy.roasts}
      step={1}
      style={tunerWidth}
      unitLabel={copy.roastUnit}
      value="medium"
      onValueChange={changesSetting('value')}
    />
  ),
  kinds: {
    value: { type: 'choice', choices: ['light', 'medium', 'full', 'french'] },
    min: { type: 'number', least: 180, most: 205, step: 5 },
    max: { type: 'number', least: 240, most: 270, step: 5 },
    step: { type: 'number', least: 1, most: 2, step: 1 },
    majorEvery: { type: 'number', least: 4, most: 20, step: 2 },
  },
  leavesOut: ['defaultValue'],
})

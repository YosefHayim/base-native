import { Stepper } from 'base-native/stepper'

import copy from '@/copy/stepper.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const stepperPlayground = createPlayground({
  control: Stepper,
  apiRows: copy.api,
  importsByPath: { 'base-native/stepper': { Stepper } },
  start: (
    <Stepper
      value={2}
      min={0}
      max={10}
      step={1}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue'],
  kinds: {
    value: { type: 'number', least: 0, most: 10, step: 1 },
    min: { type: 'number', least: 0, most: 5, step: 1 },
    max: { type: 'number', least: 5, most: 20, step: 1 },
    step: { type: 'number', least: 1, most: 5, step: 1 },
  },
})

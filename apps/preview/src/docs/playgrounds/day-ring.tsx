import { DayRing } from 'base-native/day-ring'

import copy from '@/copy/day-ring.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const dayRingPlayground = createPlayground({
  control: DayRing,
  apiRows: copy.api,
  importsByPath: {
    'base-native/day-ring': { DayRing },
  },
  start: (
    <DayRing
      disabled={false}
      endLabel={copy.wakeLabel}
      longest={1410}
      shortest={30}
      size="md"
      startLabel={copy.bedtimeLabel}
      step={15}
      value={{ start: 1395, end: 420 }}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: [
    'defaultValue',
    'startSign',
    'endSign',
    'formatTime',
    'formatLength',
  ],
  kinds: {
    step: { type: 'number', least: 5, most: 60, step: 5 },
    shortest: { type: 'number', least: 30, most: 240, step: 30 },
    longest: { type: 'number', least: 360, most: 1410, step: 30 },
  },
})

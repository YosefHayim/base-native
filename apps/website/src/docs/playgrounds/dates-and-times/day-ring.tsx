import { DayRing } from 'touchmade/day-ring'

import copy from '@/copy/day-ring.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const dayRingPlayground = createPlayground({
  control: DayRing,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/day-ring': { DayRing },
  },
  start: (
    <DayRing
      disabled={false}
      words={{ to: copy.wakeLabel, from: copy.bedtimeLabel }}
      longest={1410}
      shortest={30}
      size="md"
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

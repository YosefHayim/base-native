import { DayRing } from 'base-native/day-ring'

import copy from '@/copy/day-ring.json'

import { createPlayground } from '../playground-section/playground'

export const dayRingPlayground = createPlayground({
  control: DayRing,
  apiRows: copy.api,
  importsByPath: {
    'base-native/day-ring': { DayRing },
  },
  start: <DayRing />,
})

import { StreakMap } from 'base-native/streak-map'

import copy from '@/copy/streak-map.json'

import { createPlayground } from '../playground-section/playground'

export const streakMapPlayground = createPlayground({
  control: StreakMap,
  apiRows: copy.api,
  importsByPath: {
    'base-native/streak-map': { StreakMap },
  },
  start: <StreakMap />,
})

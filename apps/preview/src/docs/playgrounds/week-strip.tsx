import { WeekStrip } from 'base-native/week-strip'

import copy from '@/copy/week-strip.json'

import { createPlayground } from '../playground-section/playground'

export const weekStripPlayground = createPlayground({
  control: WeekStrip,
  apiRows: copy.api,
  importsByPath: {
    'base-native/week-strip': { WeekStrip },
  },
  start: <WeekStrip />,
})

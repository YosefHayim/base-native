import { LivePill } from 'base-native/live-pill'

import copy from '@/copy/live-pill.json'

import { createPlayground } from '../playground-section/playground'

export const livePillPlayground = createPlayground({
  control: LivePill,
  apiRows: copy.api,
  importsByPath: {
    'base-native/live-pill': { LivePill },
  },
  start: <LivePill />,
})

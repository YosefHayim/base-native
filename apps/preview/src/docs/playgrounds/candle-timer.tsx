import { CandleTimer } from 'base-native/candle-timer'

import copy from '@/copy/candle-timer.json'

import { createPlayground } from '../playground-section/playground'

export const candleTimerPlayground = createPlayground({
  control: CandleTimer,
  apiRows: copy.api,
  importsByPath: {
    'base-native/candle-timer': { CandleTimer },
  },
  start: <CandleTimer />,
})

import { CandleTimer } from 'base-native/candle-timer'

import copy from '@/copy/candle-timer.json'

// The time is held by the page and never moves on, so the picture stands still.
export function CandleTimerSample() {
  return (
    <CandleTimer
      label={copy.showcaseLabel}
      running
      seconds={1500}
      secondsLeft={1080}
      size="sm"
    />
  )
}

import { CandleTimer } from 'base-native/candle-timer'

import copy from '@/copy/candle-timer.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const candleTimerPlayground = createPlayground({
  control: CandleTimer,
  apiRows: copy.api,
  importsByPath: {
    'base-native/candle-timer': { CandleTimer },
  },
  start: (
    <CandleTimer
      label={copy.playgroundLabel}
      running
      seconds={1500}
      secondsLeft={1140}
      onRunningChange={changesSetting('running')}
      onSecondsLeftChange={changesSetting('secondsLeft')}
    />
  ),
  leavesOut: [
    'defaultSecondsLeft',
    'defaultRunning',
    'marks',
    'formatTime',
    'describeTimeLeft',
  ],
  kinds: {
    seconds: { type: 'number', least: 60, most: 3600, step: 60 },
    secondsLeft: { type: 'number', least: 0, most: 3600, step: 10 },
  },
})

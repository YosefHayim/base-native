import { IntervalTimer } from 'touchmade/interval-timer'

import copy from '@/copy/interval-timer.json'

import { createPlayground } from '@/docs/playground-section/playground'

const timerWidth = { width: 280, maxWidth: '100%' } as const

export const intervalTimerPlayground = createPlayground({
  control: IntervalTimer,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/interval-timer': { IntervalTimer },
  },
  start: (
    <IntervalTimer
      defaultValue={{ seconds: 15, startedAt: null }}
      prepare={5}
      rest={10}
      rounds={4}
      size="sm"
      style={timerWidth}
      work={20}
    />
  ),
  leavesOut: ['value', 'defaultValue', 'steps'],
  kinds: {
    work: { type: 'number', least: 5, most: 120, step: 5 },
    rest: { type: 'number', least: 0, most: 60, step: 5 },
    prepare: { type: 'number', least: 0, most: 30, step: 5 },
    rounds: { type: 'number', least: 1, most: 20, step: 1 },
  },
})

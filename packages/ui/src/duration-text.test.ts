import { expect, test } from 'vitest'

import { formatPlayTime } from './audio-player-rules'
import { writeCallTime } from './call-rules'
import { formatFilmedTime } from './camera-capture-zoom'
import { formatClockTime } from './candle-timer-clock'
import { formatClock } from './run-splits-route'
import { writeSecondsLeft } from './use-resend-wait'
import { writeClock } from './video-feed-rules'
import { readClockLabel } from './video-player'
import { formatSeconds } from './voice-note-rules'

const SEVENTY_FIVE_MINUTES = 75 * 60

test('75 minutes reads with its hour in every control', function showsTheHour() {
  const written = [
    formatPlayTime(SEVENTY_FIVE_MINUTES),
    writeCallTime(SEVENTY_FIVE_MINUTES),
    formatFilmedTime(SEVENTY_FIVE_MINUTES),
    formatClockTime(SEVENTY_FIVE_MINUTES),
    formatClock(SEVENTY_FIVE_MINUTES),
    writeSecondsLeft(SEVENTY_FIVE_MINUTES),
    writeClock(SEVENTY_FIVE_MINUTES),
    readClockLabel(SEVENTY_FIVE_MINUTES),
    formatSeconds(SEVENTY_FIVE_MINUTES),
  ]

  expect(written).toEqual(Array(written.length).fill('1:15:00'))
})

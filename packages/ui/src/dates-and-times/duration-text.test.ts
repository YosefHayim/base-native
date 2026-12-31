import { expect, test } from 'vitest'
import { formatSeconds } from '../chat/voice-note/rules'
import { formatClock } from '../maps-and-places/run-splits/route'
import { formatPlayTime } from '../media/audio-player/rules'
import { formatFilmedTime } from '../media/camera-capture/zoom'
import { writeClock } from '../media/video-feed/rules'
import { readClockLabel } from '../media/video-player/video-player'
import { writeCallTime } from '../screens/call-rules'
import { writeSecondsLeft } from '../screens/use-resend-wait'
import { formatClockTime } from './candle-timer/clock'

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

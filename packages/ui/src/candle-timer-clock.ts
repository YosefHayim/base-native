import { useEffect, useRef, useState } from 'react'
import type { CandleTimerWords } from './candle-timer-words'

export interface CandleMark {
  secondsLeft: number
  label?: string
}

export interface ClockReading {
  secondsLeft: number
  readAt: number
}

interface BurningCandle {
  seconds: number
  secondsLeft: number | undefined
  defaultSecondsLeft: number | undefined
  isRunning: boolean
  onSecondsLeftChange: ((secondsLeft: number) => void) | undefined
}

const SECOND = 1000
const MINUTE_SECONDS = 60
const HOUR_SECONDS = 60 * MINUTE_SECONDS

// Half a pixel of a large candle, so it gets shorter without steps.
const STEPS_IN_CANDLE = 400
const SHORTEST_TICK = 40

const MARK_NEWS_SECONDS = 10

export function useSecondsLeft({
  seconds,
  secondsLeft: heldSeconds,
  defaultSecondsLeft = seconds,
  isRunning,
  onSecondsLeftChange,
}: BurningCandle): number {
  const [countedSeconds, setCountedSeconds] = useState<number | null>(null)
  const ownSeconds = countedSeconds ?? defaultSecondsLeft
  const pickedSeconds = pickShownSeconds(ownSeconds, heldSeconds)
  const shownSeconds = limitSeconds(pickedSeconds, seconds)
  const isBurning = isRunning && shownSeconds > 0

  const clock = useRef<ClockReading>({ secondsLeft: 0, readAt: 0 })
  const latest = useRef({ shownSeconds, seconds, onSecondsLeftChange })

  useEffect(function rememberLatest() {
    latest.current = { shownSeconds, seconds, onSecondsLeftChange }
  })

  useEffect(
    function followClock() {
      if (isBurning == false) {
        return
      }

      let nextTick: ReturnType<typeof setTimeout>

      clock.current = {
        secondsLeft: latest.current.shownSeconds,
        readAt: Date.now(),
      }

      // Reads the clock on every tick. Counting the ticks would go wrong when
      // the phone or the browser tab sleeps.
      function readClock() {
        const before = clock.current
        const now = readAgain(before, Date.now())

        clock.current = now
        setCountedSeconds(now.secondsLeft)

        const wholeSeconds = Math.ceil(now.secondsLeft)

        if (wholeSeconds != Math.ceil(before.secondsLeft)) {
          latest.current.onSecondsLeftChange?.(wholeSeconds)
        }
      }

      function tick() {
        readClock()

        if (clock.current.secondsLeft > 0) {
          waitForTick()
        }
      }

      function waitForTick() {
        const milliseconds = pickTickMilliseconds(
          clock.current.secondsLeft,
          latest.current.seconds,
        )

        nextTick = setTimeout(tick, milliseconds)
      }

      waitForTick()

      return function stopClock() {
        clearTimeout(nextTick)
        readClock()
      }
    },
    [isBurning],
  )

  useEffect(
    function followApp() {
      const isSameSecond = heldSeconds == Math.ceil(clock.current.secondsLeft)

      if (heldSeconds == null || isSameSecond) {
        return
      }

      clock.current = { secondsLeft: heldSeconds, readAt: Date.now() }
    },
    [heldSeconds],
  )

  return shownSeconds
}

// The app holds whole seconds. Within the same second the clock knows better.
export function pickShownSeconds(
  ownSeconds: number,
  heldSeconds: number | undefined,
): number {
  if (heldSeconds == null || heldSeconds == Math.ceil(ownSeconds)) {
    return ownSeconds
  }

  return heldSeconds
}

export function limitSeconds(secondsLeft: number, seconds: number): number {
  return Math.max(0, Math.min(secondsLeft, seconds))
}

export function readAgain(before: ClockReading, now: number): ClockReading {
  // A clock that was set back must not make the candle grow.
  const secondsGone = Math.max(0, now - before.readAt) / SECOND
  const secondsLeft = Math.max(0, before.secondsLeft - secondsGone)

  return { secondsLeft, readAt: now }
}

// Wakes when the shown second changes, or sooner when a short candle would
// otherwise get shorter in steps.
export function pickTickMilliseconds(
  secondsLeft: number,
  seconds: number,
): number {
  const nextWholeSecond = Math.ceil(secondsLeft) - 1
  const untilNextSecond = (secondsLeft - nextWholeSecond) * SECOND
  const untilNextStep = (seconds * SECOND) / STEPS_IN_CANDLE
  const smoothTick = Math.max(SHORTEST_TICK, untilNextStep)

  return Math.min(untilNextSecond, smoothTick)
}

export function measureShareLeft(secondsLeft: number, seconds: number): number {
  if (seconds <= 0) {
    return 0
  }

  return limitSeconds(secondsLeft, seconds) / seconds
}

export function listQuarterMarks(seconds: number): readonly CandleMark[] {
  return [
    { secondsLeft: seconds * 0.75 },
    { secondsLeft: seconds * 0.5 },
    { secondsLeft: seconds * 0.25 },
  ]
}

// Only news is spoken: a mark the candle has just reached.
export function findReachedMark(
  marks: readonly CandleMark[],
  secondsLeft: number,
): CandleMark | undefined {
  return marks.find(function isJustReached(mark) {
    const secondsSince = mark.secondsLeft - secondsLeft

    return secondsSince >= 0 && secondsSince < MARK_NEWS_SECONDS
  })
}

// Keeps names that would touch apart, from the top of the candle down.
export function spreadLabels(
  places: readonly number[],
  leastGap: number,
): readonly number[] {
  let lastPlace = Number.NEGATIVE_INFINITY

  return places.map(function moveBelowLast(place) {
    const freePlace = Math.max(place, lastPlace + leastGap)

    lastPlace = freePlace

    return freePlace
  })
}

export function formatClockTime(secondsLeft: number): string {
  const wholeSeconds = Math.ceil(secondsLeft)
  const hours = Math.floor(wholeSeconds / HOUR_SECONDS)
  const minutes = Math.floor((wholeSeconds % HOUR_SECONDS) / MINUTE_SECONDS)
  const seconds = wholeSeconds % MINUTE_SECONDS
  const shownSeconds = String(seconds).padStart(2, '0')

  if (hours == 0) {
    return `${minutes}:${shownSeconds}`
  }

  const shownMinutes = String(minutes).padStart(2, '0')

  return `${hours}:${shownMinutes}:${shownSeconds}`
}

export function describeMinutesLeft(
  secondsLeft: number,
  words: CandleTimerWords,
): string {
  if (secondsLeft < MINUTE_SECONDS) {
    return words.lessThanAMinuteLeft
  }

  const minutes = Math.round(secondsLeft / MINUTE_SECONDS)

  return words.minutesLeft(minutes)
}

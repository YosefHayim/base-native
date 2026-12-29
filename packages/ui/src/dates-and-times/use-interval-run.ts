import { useEffect, useRef, useState } from 'react'
import { AppState } from 'react-native'

import {
  findPlace,
  type IntervalPlace,
  type IntervalRun,
  type IntervalStep,
  READY_RUN,
  readMillisecondsToNextSecond,
  readPassedSeconds,
  sumSeconds,
} from './interval-timer-plan'

interface IntervalRunSettings {
  steps: readonly IntervalStep[]
  value: IntervalRun | undefined
  defaultValue: IntervalRun | undefined
  onValueChange: ((run: IntervalRun) => void) | undefined
  clock: () => number
  // A step that starts by itself, or because somebody skipped to it.
  onPlaceChange: (place: IntervalPlace) => void
  // Once for each shown second of a running timer.
  onSecond: (secondsLeft: number) => void
}

export function useIntervalRun({
  steps,
  value,
  defaultValue = READY_RUN,
  onValueChange,
  clock,
  onPlaceChange,
  onSecond,
}: IntervalRunSettings) {
  const [storedRun, setStoredRun] = useState(defaultValue)
  // Unknown until the first look at the clock, so the first picture is the same
  // on every device.
  const [now, setNow] = useState<number | null>(null)

  const run = value ?? storedRun
  const total = sumSeconds(steps)
  const passedSeconds = Math.min(readPassed(run, now), total)
  const place = findPlace(steps, passedSeconds)
  const isRunning = run.startedAt != null && place.isFinished == false

  const latest = useRef({ clock, onPlaceChange, onSecond, place, run, steps })
  const seenIndex = useRef(place.index)
  const seenSecond = useRef('')

  useEffect(function rememberLatest() {
    latest.current = { clock, onPlaceChange, onSecond, place, run, steps }
  })

  function changeRun(nextRun: IntervalRun) {
    setStoredRun(nextRun)
    setNow(nextRun.startedAt)
    onValueChange?.(nextRun)
  }

  function start() {
    changeRun({ seconds: passedSeconds, startedAt: clock() })
  }

  function pause() {
    const seconds = Math.min(readPassedSeconds(run, clock()), total)

    changeRun({ seconds, startedAt: null })
  }

  function goTo(seconds: number) {
    if (isRunning) {
      changeRun({ seconds, startedAt: clock() })
      return
    }

    changeRun({ seconds, startedAt: null })
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: a skip looks at the clock again
  useEffect(
    function followClock() {
      if (isRunning == false) {
        return
      }

      let nextLook: ReturnType<typeof setTimeout>

      function lookAtClock() {
        const time = latest.current.clock()
        const seconds = readPassedSeconds(latest.current.run, time)
        const nextPlace = findPlace(latest.current.steps, seconds)

        clearTimeout(nextLook)
        setNow(time)

        if (nextPlace.isFinished) {
          return
        }

        const secondsLeft = Math.ceil(nextPlace.secondsLeft)
        const thisSecond = `${nextPlace.index} ${secondsLeft}`

        // A timer can wake a moment too early and see the same second twice.
        if (thisSecond != seenSecond.current) {
          seenSecond.current = thisSecond
          latest.current.onSecond(secondsLeft)
        }

        nextLook = setTimeout(
          lookAtClock,
          readMillisecondsToNextSecond(nextPlace.secondsLeft),
        )
      }

      nextLook = setTimeout(lookAtClock, 0)

      // A phone stops the timer of an app in the background. Back in front, the
      // right step has to be there at once.
      const subscription = AppState.addEventListener('change', lookAtClock)

      return function stopFollowing() {
        clearTimeout(nextLook)
        subscription.remove()
      }
    },
    [isRunning, run],
  )

  useEffect(
    function reportNewPlace() {
      if (seenIndex.current == place.index) {
        return
      }

      seenIndex.current = place.index
      latest.current.onPlaceChange(latest.current.place)
    },
    [place.index],
  )

  return { passedSeconds, place, isRunning, total, start, pause, goTo }
}

function readPassed(run: IntervalRun, now: number | null): number {
  if (now == null) {
    return run.seconds
  }

  return readPassedSeconds(run, now)
}

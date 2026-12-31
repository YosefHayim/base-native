import { useEffect, useRef, useState } from 'react'
import { MILLISECONDS_IN_SECOND } from '../../dates-and-times/time-units'
import { useLocale } from '../../design/locale'
import { useIsInBuiltPage } from '../../hooks/use-is-in-built-page'
import { countMinutesLeft, isSameDay } from '../problem-screen/waits'

interface BackAtClockOptions {
  backAt: Date
  onTimeReached: (() => void) | undefined
}

// The time to show and the minutes still to wait. A page that is built ahead of
// time doesn't know the clock of its reader, so it has no time to show.
export function useBackAtClock({ backAt, onTimeReached }: BackAtClockOptions) {
  const locale = useLocale()
  const isInBuiltPage = useIsInBuiltPage()
  const backAtMoment = backAt.getTime()

  // The clock keeps running while the app draws the screen again.
  const latestOnTimeReached = useRef(onTimeReached)

  useEffect(function keepLatestFunction() {
    latestOnTimeReached.current = onTimeReached
  })

  const [minutesLeft, setMinutesLeft] = useState(function readMinutes() {
    return countMinutesLeft(backAt, new Date())
  })

  useEffect(
    function followTheClock() {
      if (minutesLeft == 0) {
        return undefined
      }

      const timer = setInterval(function lookAtTheClock() {
        const nextMinutesLeft = countMinutesLeft(
          new Date(backAtMoment),
          new Date(),
        )

        setMinutesLeft(nextMinutesLeft)

        if (nextMinutesLeft == 0) {
          latestOnTimeReached.current?.()
        }
      }, MILLISECONDS_IN_SECOND)

      return function stopLooking() {
        clearInterval(timer)
      }
    },
    [backAtMoment, minutesLeft],
  )

  let backAtTime: string | null = null

  if (isInBuiltPage == false) {
    backAtTime = writeTime(backAt, locale)
  }

  return { backAtTime, minutesLeft }
}

// In the clock of the language: 14:30 or 2:30 PM. Another day gets its name.
function writeTime(moment: Date, locale: string | undefined) {
  if (isSameDay(moment, new Date())) {
    return moment.toLocaleTimeString(locale, {
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  return moment.toLocaleString(locale, {
    weekday: 'long',
    hour: 'numeric',
    minute: '2-digit',
  })
}

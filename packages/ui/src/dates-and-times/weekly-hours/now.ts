import { useEffect, useState } from 'react'

import { useIsInBuiltPage } from '../hooks/use-is-in-built-page'
import { WEEK_DAYS, type WeekMoment } from './weekly-hours-rules'

const HALF_A_MINUTE = 30_000

// The day and the minute on the clock of this phone, or the moment the app
// passes. Null on a page that is built ahead of time, before its visitor is
// there.
export function useWeekMoment(passedNow: Date | undefined): WeekMoment | null {
  const isInBuiltPage = useIsInBuiltPage()
  const [clockNow, setClockNow] = useState(readClock)

  useEffect(
    function followClock() {
      if (passedNow != null) {
        return
      }

      const ticking = setInterval(function lookAtClock() {
        setClockNow(readClock())
      }, HALF_A_MINUTE)

      return function stopTicking() {
        clearInterval(ticking)
      }
    },
    [passedNow],
  )

  if (passedNow != null) {
    return toWeekMoment(passedNow)
  }

  if (isInBuiltPage) {
    return null
  }

  return toWeekMoment(clockNow)
}

function readClock() {
  return new Date()
}

function toWeekMoment(moment: Date): WeekMoment {
  return {
    day: WEEK_DAYS[moment.getDay()] ?? 'sunday',
    minute: moment.getHours() * 60 + moment.getMinutes(),
  }
}

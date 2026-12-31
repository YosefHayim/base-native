import { useEffect, useState } from 'react'
import { useIsInBuiltPage } from '../../hooks/use-is-in-built-page'

const HALF_A_MINUTE = 30_000

// The clock of this phone, or the moment the app passes. Null on a page that is
// built ahead of time, before its visitor is there.
export function useDevicesNow(passedNow: Date | undefined): Date | null {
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
    return passedNow
  }

  if (isInBuiltPage) {
    return null
  }

  return clockNow
}

function readClock() {
  return new Date()
}

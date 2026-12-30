import { useEffect, useState } from 'react'
import { AppState } from 'react-native'
import { writeDuration } from '../dates-and-times/duration-text'
import { MILLISECONDS_IN_SECOND } from '../dates-and-times/time-units'

interface ResendWait {
  startedAt: number
  now: number
}

// Counts from the clock and not from the ticks, because a phone stops the ticks
// of an app in the background.
export function useResendWait(waitSeconds: number) {
  const [wait, setWait] = useState(startWait)
  const secondsLeft = readSecondsLeft(wait, waitSeconds)
  const isWaiting = secondsLeft > 0

  useEffect(
    function followClock() {
      if (isWaiting == false) {
        return
      }

      function readClock() {
        setWait(function moveToNow(waitBefore) {
          return { startedAt: waitBefore.startedAt, now: Date.now() }
        })
      }

      const ticking = setInterval(readClock, MILLISECONDS_IN_SECOND)
      const appChanges = AppState.addEventListener('change', readClock)

      return function stopFollowing() {
        clearInterval(ticking)
        appChanges.remove()
      }
    },
    [isWaiting],
  )

  function startAgain() {
    setWait(startWait())
  }

  return { secondsLeft, startAgain }
}

function startWait(): ResendWait {
  const now = Date.now()

  return { startedAt: now, now }
}

export function readSecondsLeft(wait: ResendWait, waitSeconds: number) {
  const secondsPassed = Math.floor(
    (wait.now - wait.startedAt) / MILLISECONDS_IN_SECOND,
  )

  // Someone can set the clock of the phone back, and that must not make it longer.
  if (secondsPassed < 0) {
    return waitSeconds
  }

  return Math.max(0, waitSeconds - secondsPassed)
}

export function writeSecondsLeft(secondsLeft: number): string {
  return writeDuration(secondsLeft)
}

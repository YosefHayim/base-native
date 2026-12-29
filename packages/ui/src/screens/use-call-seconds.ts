import { useEffect, useState } from 'react'

interface CallTimes {
  startedAt: number | undefined
  endedAt: number | undefined
  isOver: boolean
}

// Counts from the real start, so the time is right after the app slept. Gives
// null when nobody knows how long the call was.
export function useCallSeconds({ startedAt, endedAt, isOver }: CallTimes) {
  const [seconds, setSeconds] = useState<number | null>(null)

  useEffect(
    function countSeconds() {
      if (startedAt == null || isOver) {
        return undefined
      }

      const callStart = startedAt

      function readClock() {
        setSeconds((Date.now() - callStart) / 1000)
      }

      readClock()

      const ticking = setInterval(readClock, 1000)

      return function stopCounting() {
        clearInterval(ticking)
        // The last tick can be old, because nothing ticks while the app sleeps.
        readClock()
      }
    },
    [startedAt, isOver],
  )

  if (startedAt == null) {
    return null
  }

  if (isOver && endedAt != null) {
    return (endedAt - startedAt) / 1000
  }

  return seconds
}

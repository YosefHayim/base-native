import { useEffect, useState } from 'react'

// Counts from the real start, so the time is right after the app slept. It
// stands still at the last second once the call is over.
export function useCallSeconds(startedAt: number | undefined, isOver: boolean) {
  const [seconds, setSeconds] = useState(0)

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
      }
    },
    [startedAt, isOver],
  )

  return seconds
}

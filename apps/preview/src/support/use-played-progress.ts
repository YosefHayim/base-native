import { useEffect, useState } from 'react'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

interface PlayedProgress {
  isPlaying: boolean
  waitMilliseconds: number
  milliseconds: number
}

// Goes from 0 to 1 once. With less motion the picture is finished at once.
export function usePlayedProgress({
  isPlaying,
  waitMilliseconds,
  milliseconds,
}: PlayedProgress): number {
  const isMotionReduced = useReducedMotion()
  const [progress, setProgress] = useState(0)

  useEffect(
    function playOnce() {
      if (isPlaying == false || isMotionReduced) {
        return
      }

      let startsAt: number | null = null
      let nextFrame = requestAnimationFrame(drawFrame)

      function drawFrame(now: number) {
        if (startsAt == null) {
          startsAt = now + waitMilliseconds
        }

        const played = Math.max((now - startsAt) / milliseconds, 0)

        setProgress(Math.min(played, 1))

        if (played < 1) {
          nextFrame = requestAnimationFrame(drawFrame)
        }
      }

      return function stopPlaying() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [isPlaying, isMotionReduced, waitMilliseconds, milliseconds],
  )

  if (isPlaying && isMotionReduced) {
    return 1
  }

  return progress
}

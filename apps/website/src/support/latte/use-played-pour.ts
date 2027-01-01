import { useEffect, useState } from 'react'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

// First the card arrives.
const WAIT_MILLISECONDS = 700
const POUR_MILLISECONDS = 4200

// Goes from 0 to 1 once. With less motion the heart is finished at once.
export function usePlayedPour(): number {
  const isMotionReduced = useReducedMotion()
  const [pour, setPour] = useState(0)

  useEffect(
    function pourOnce() {
      if (isMotionReduced) {
        return
      }

      let startsAt: number | null = null
      let nextFrame = requestAnimationFrame(drawFrame)

      function drawFrame(now: number) {
        if (startsAt == null) {
          startsAt = now + WAIT_MILLISECONDS
        }

        const poured = Math.max((now - startsAt) / POUR_MILLISECONDS, 0)

        setPour(Math.min(poured, 1))

        if (poured < 1) {
          nextFrame = requestAnimationFrame(drawFrame)
        }
      }

      return function stopPouring() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [isMotionReduced],
  )

  if (isMotionReduced) {
    return 1
  }

  return pour
}

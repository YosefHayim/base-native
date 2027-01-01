import { useEffect, useState } from 'react'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

// Long enough for the slowest entrance to land and be looked at.
const PLAY_MILLISECONDS = 1500

// How often a picture has played, and whether it plays now. It plays again and
// again under the mouse, and stands still for people who chose less motion.
export function usePlayCount(isUnderMouse: boolean) {
  const isMotionReduced = useReducedMotion()
  const [playCount, setPlayCount] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  function playOnce() {
    if (isMotionReduced) {
      return
    }

    setIsPlaying(true)
    setPlayCount(playCount + 1)
  }

  useEffect(
    function endOrPlayAgain() {
      if (isPlaying == false) {
        return
      }

      const timer = setTimeout(function decideAfterPlay() {
        if (isUnderMouse) {
          setPlayCount(playCount + 1)

          return
        }

        setIsPlaying(false)
      }, PLAY_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(timer)
      }
    },
    [isPlaying, isUnderMouse, playCount],
  )

  return { playCount, isPlaying, playOnce }
}

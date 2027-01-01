import { useEffect, useState } from 'react'

const LESS_MOTION = '(prefers-reduced-motion: reduce)'

// Whether the films may move: not when the device asks for less motion, and not
// after the visitor paused them.
export function useFilmsMotion() {
  const [isPaused, setIsPaused] = useState(false)
  const [wantsLessMotion, setWantsLessMotion] = useState(true)

  function handlePauseToggle() {
    setIsPaused(isPaused == false)
  }

  useEffect(function followMotionWish() {
    const motionWish = window.matchMedia(LESS_MOTION)

    function readWish() {
      setWantsLessMotion(motionWish.matches)
    }

    readWish()
    motionWish.addEventListener('change', readWish)

    return function stopFollowing() {
      motionWish.removeEventListener('change', readWish)
    }
  }, [])

  const canMove = isPaused == false && wantsLessMotion == false

  return { canMove, isPaused, wantsLessMotion, handlePauseToggle }
}

import { useEffect, useRef } from 'react'

const START_AFTER_MILLISECONDS = 900
const SWEEP_MILLISECONDS = 1800
const STEP_MILLISECONDS = 50
const SWEEP_DEGREES = 80

interface FirstSweep {
  restingHue: number
  onHueChange: (hue: number) => void
}

// Once, shortly after the page opens, the color travels a little way and comes
// back, so a visitor sees that the dial and the phone are one thing. The first
// touch ends it, and a visitor who asked for less motion never sees it.
export function useFirstSweep({ restingHue, onHueChange }: FirstSweep) {
  const stopSweep = useRef(function nothingToStop() {})
  const showHue = useRef(onHueChange)

  // The steps below call the newest one, which knows the newest look.
  useEffect(function keepNewestHueChange() {
    showHue.current = onHueChange
  })

  useEffect(
    function sweepOnce() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return
      }

      let passed = 0
      let steps: ReturnType<typeof setInterval> | undefined

      function takeStep() {
        passed = passed + STEP_MILLISECONDS
        const share = Math.min(passed / SWEEP_MILLISECONDS, 1)
        const away = Math.round(Math.sin(share * Math.PI) * SWEEP_DEGREES)
        showHue.current(restingHue + away)

        if (share == 1) {
          clearInterval(steps)
        }
      }

      const start = setTimeout(function startSteps() {
        steps = setInterval(takeStep, STEP_MILLISECONDS)
      }, START_AFTER_MILLISECONDS)

      function stop() {
        clearTimeout(start)
        clearInterval(steps)
      }

      stopSweep.current = stop

      return stop
    },
    [restingHue],
  )

  return function endSweep() {
    stopSweep.current()
  }
}

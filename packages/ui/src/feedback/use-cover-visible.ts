import { useEffect, useRef, useState } from 'react'

import { planCoverStep } from './loading-cover-time'

// Waits before the sign of loading shows, and then keeps it long enough to be
// seen.
export function useCoverVisible(busy: boolean, delay: number): boolean {
  const [isVisible, setIsVisible] = useState(false)
  const visibleSince = useRef(0)

  useEffect(
    function followWork() {
      const step = planCoverStep({
        busy,
        visible: isVisible,
        delay,
        visibleMilliseconds: Date.now() - visibleSince.current,
      })

      if (step == null) {
        return
      }

      const stepTimer = setTimeout(function takeStep() {
        visibleSince.current = Date.now()
        setIsVisible(step.visible)
      }, step.afterMilliseconds)

      return function stopWaiting() {
        clearTimeout(stepTimer)
      }
    },
    [busy, delay, isVisible],
  )

  return isVisible
}

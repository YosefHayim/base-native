// How a week of notifications works. How it looks is in notification-week.tsx.
import { useEffect, useState } from 'react'

import { useReducedMotion } from '../../hooks/use-reduced-motion'

interface Arrivals<Arriving> {
  notifications: readonly Arriving[]
  firstAfter: number
  nextAfter: number
}

// One more of them each time the wait is over. All of them at once for a person
// who asked for less movement.
export function useArrivedNotifications<Arriving>({
  notifications,
  firstAfter,
  nextAfter,
}: Arrivals<Arriving>): readonly Arriving[] {
  const isMotionReduced = useReducedMotion()
  const [arrivedCount, setArrivedCount] = useState(0)

  useEffect(
    function letTheNextOneArrive() {
      if (arrivedCount == notifications.length) {
        return
      }

      let wait = nextAfter

      if (arrivedCount == 0) {
        wait = firstAfter
      }

      const arrival = setTimeout(function arrive() {
        setArrivedCount(arrivedCount + 1)
      }, wait)

      return function stopWaiting() {
        clearTimeout(arrival)
      }
    },
    [arrivedCount, firstAfter, nextAfter, notifications.length],
  )

  if (isMotionReduced) {
    return notifications
  }

  return notifications.slice(0, arrivedCount)
}

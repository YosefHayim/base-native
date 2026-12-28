import { type RefObject, useEffect, useState } from 'react'

// Whether a place is in the window, or less than this distance away from it.
export function useIsNear(place: RefObject<unknown>, distance: string) {
  const [isNear, setIsNear] = useState(false)

  useEffect(
    function followPlace() {
      if (place.current instanceof Element == false) {
        return
      }

      // The page scrolls inside this element, not in the window.
      const scroller = place.current.closest('[role=main]')

      const observer = new IntersectionObserver(
        function noticeDistance(entries) {
          setIsNear(entries.at(-1)?.isIntersecting == true)
        },
        { root: scroller, rootMargin: distance },
      )

      observer.observe(place.current)

      return function stopFollowing() {
        observer.disconnect()
      }
    },
    [place, distance],
  )

  return isNear
}

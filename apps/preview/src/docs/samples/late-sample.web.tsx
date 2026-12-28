import { type ReactNode, useEffect, useRef, useState } from 'react'

interface LateSampleProps {
  // The room it takes until it is drawn, so nothing below moves.
  height?: number
  children: ReactNode
}

// About two windows, so a sample is there before anybody scrolls to it.
const ROOM_AROUND_WINDOW = '1600px'

// The page of all components would be 5 MB with every sample in it, and Google
// reads only the first 2 MB. So a sample far down is drawn on the way to it.
export function LateSample({ height = 0, children }: LateSampleProps) {
  const placeRef = useRef<HTMLDivElement>(null)
  const [isNearWindow, setIsNearWindow] = useState(false)

  useEffect(function drawOnTheWay() {
    const place = placeRef.current

    if (place == null) {
      return
    }

    const observer = new IntersectionObserver(
      function drawWhenNear(places) {
        if (places.at(-1)?.isIntersecting) {
          observer.disconnect()
          setIsNearWindow(true)
        }
      },
      { scrollMargin: ROOM_AROUND_WINDOW },
    )

    observer.observe(place)

    return function stopWaiting() {
      observer.disconnect()
    }
  }, [])

  if (isNearWindow) {
    return children
  }

  return <div ref={placeRef} style={{ height }} />
}

import { type PointerEvent as ReactPointerEvent, useRef, useState } from 'react'

import { isOverJar, type Place, restingPlace } from './coin-flight'

interface Grab {
  pageX: number
  pageY: number
}

// The coin on the shelf can be taken with a mouse or a finger. Dropped over the
// jar it is thrown in, and anywhere else it goes back to the shelf.
export function useCoinInHand(onDrop: (place: Place) => void) {
  const [coinPlace, setCoinPlace] = useState(restingPlace)
  const [isHeld, setIsHeld] = useState(false)
  const grab = useRef<Grab | null>(null)

  function takeCoin(event: ReactPointerEvent<SVGElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    grab.current = { pageX: event.pageX, pageY: event.pageY }
    setIsHeld(true)
  }

  function moveCoin(event: ReactPointerEvent<SVGElement>) {
    if (grab.current == null) {
      return
    }

    setCoinPlace({
      x: restingPlace.x + event.pageX - grab.current.pageX,
      y: restingPlace.y + event.pageY - grab.current.pageY,
    })
  }

  // Also when the browser takes the finger away, such as for scrolling.
  function putCoinBack() {
    grab.current = null
    setIsHeld(false)
    setCoinPlace(restingPlace)
  }

  function letCoinGo() {
    if (grab.current == null) {
      return
    }

    if (isOverJar(coinPlace) == false) {
      putCoinBack()

      return
    }

    grab.current = null
    setIsHeld(false)
    onDrop(coinPlace)
  }

  return { coinPlace, isHeld, takeCoin, moveCoin, letCoinGo, putCoinBack }
}

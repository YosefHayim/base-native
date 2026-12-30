import { type RefObject, useCallback, useEffect, useState } from 'react'
import { Dimensions, type ViewInstance } from 'react-native'

import { useRightToLeft } from './use-right-to-left'

// Still to come, on the screen now, or already scrolled past.
export type PlaceOnPage = 'ahead' | 'seen' | 'passed'

interface ScreenBox {
  left: number
  top: number
  width: number
  height: number
}

interface PageView {
  screen: { width: number; height: number }
  isRightToLeft: boolean
}

// Scrolling has no event that every page shares, so one timer looks for all
// the parts that still wait. It stops when none is left.
const LOOK_AGAIN_MILLISECONDS = 100
const waitingLooks = new Set<() => void>()
let lookTimer: ReturnType<typeof setInterval> | null = null

export function usePlaceOnPage(
  area: RefObject<ViewInstance | null>,
  isWaiting: boolean,
) {
  const isRightToLeft = useRightToLeft()
  const [place, setPlace] = useState<PlaceOnPage>('ahead')

  const look = useCallback(
    function look() {
      area.current?.measureInWindow(
        function rememberPlace(left, top, width, height) {
          const box = { left, top, width, height }
          const screen = Dimensions.get('window')

          const latestPlace = readPlaceOnPage(box, { screen, isRightToLeft })

          // Only the first sighting counts, so nothing plays twice.
          setPlace(function keepFirstSighting(firstPlace) {
            if (firstPlace != 'ahead') {
              return firstPlace
            }

            return latestPlace
          })
        },
      )
    },
    [area, isRightToLeft],
  )

  const isStillAhead = isWaiting && place == 'ahead'

  useEffect(
    function lookUntilItComes() {
      if (isStillAhead == false) {
        return
      }

      return keepLooking(look)
    },
    [isStillAhead, look],
  )

  return { place, look }
}

// A part on a closed screen has no size, so it keeps waiting.
export function readPlaceOnPage(box: ScreenBox, view: PageView): PlaceOnPage {
  const { screen, isRightToLeft } = view

  if (box.width <= 0 || box.height <= 0) {
    return 'ahead'
  }

  const isAbove = box.top + box.height <= 0
  const isLeftOfScreen = box.left + box.width <= 0
  const isRightOfScreen = box.left >= screen.width
  const isBehindSideways =
    (isLeftOfScreen && isRightToLeft == false) ||
    (isRightOfScreen && isRightToLeft)

  if (isAbove || isBehindSideways) {
    return 'passed'
  }

  if (box.top >= screen.height || isLeftOfScreen || isRightOfScreen) {
    return 'ahead'
  }

  return 'seen'
}

function keepLooking(look: () => void) {
  waitingLooks.add(look)

  if (lookTimer == null) {
    lookTimer = setInterval(lookForAll, LOOK_AGAIN_MILLISECONDS)
  }

  return function stopLooking() {
    waitingLooks.delete(look)

    if (waitingLooks.size == 0 && lookTimer != null) {
      clearInterval(lookTimer)
      lookTimer = null
    }
  }
}

function lookForAll() {
  for (const look of waitingLooks) {
    look()
  }
}

import { type RefObject, useEffect, useEffectEvent } from 'react'
import { Platform } from 'react-native'
import { canListenTo } from '../../device/browser-element'

interface ScrollTurn {
  deltaX: number
  deltaY: number
  ctrlKey: boolean
  preventDefault: () => void
}

type TurnListener = (turn: ScrollTurn) => void

// The little of a browser element that a phone's type list leaves out.
interface PageElement {
  addEventListener: (
    name: 'wheel',
    listener: TurnListener,
    options: { passive: boolean },
  ) => void
  removeEventListener: (name: 'wheel', listener: TurnListener) => void
}

// Hands over how far a mouse wheel or a trackpad turned. The page stays put.
export function useScrollTurns(
  laneRef: RefObject<unknown>,
  onTurn: (distance: number) => void,
) {
  const turnLane = useEffectEvent(onTurn)

  // React listens to the wheel in a way that cannot stop the page's scroll.
  useEffect(
    function listenToTurns() {
      const lane = laneRef.current

      if (Platform.OS != 'web' || canListenTo<PageElement>(lane) == false) {
        return
      }

      function answerTurn(turn: ScrollTurn) {
        const isSideways = Math.abs(turn.deltaX) > Math.abs(turn.deltaY)

        // Two fingers that zoom the page arrive as a turn with Control.
        if (turn.ctrlKey || isSideways) {
          return
        }

        turn.preventDefault()
        turnLane(turn.deltaY)
      }

      lane.addEventListener('wheel', answerTurn, { passive: false })

      return function stopListening() {
        lane.removeEventListener('wheel', answerTurn)
      }
    },
    [laneRef],
  )
}

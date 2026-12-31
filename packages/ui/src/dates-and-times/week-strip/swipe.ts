import { useLayoutEffect, useRef, useState } from 'react'
import {
  type GestureResponderHandlers,
  PanResponder,
  type PanResponderGestureState,
} from 'react-native'

interface SwipeActions {
  onStart: () => void
  onPull: (distance: number) => void
  onLetGo: (gesture: PanResponderGestureState) => void
  onCancel: () => void
}

const SMALLEST_PULL = 8

// One responder for the whole life of the strip: a new one with every drawing
// would forget how far the finger has come.
export function useWeekSwipe(actions: SwipeActions): GestureResponderHandlers {
  const latestActions = useRef(actions)
  const [handlers, setHandlers] = useState<GestureResponderHandlers>({})

  useLayoutEffect(function keepLatestActions() {
    latestActions.current = actions
  })

  useLayoutEffect(function createSwipe() {
    const swipe = PanResponder.create({
      onMoveShouldSetPanResponderCapture(_, { dx, dy }) {
        return Math.abs(dx) > SMALLEST_PULL && Math.abs(dx) > Math.abs(dy)
      },
      onPanResponderGrant() {
        latestActions.current.onStart()
      },
      onPanResponderMove(_, { dx }) {
        latestActions.current.onPull(dx)
      },
      onPanResponderRelease(_, gesture) {
        latestActions.current.onLetGo(gesture)
      },
      onPanResponderTerminate() {
        latestActions.current.onCancel()
      },
      onPanResponderTerminationRequest() {
        return false
      },
    })

    setHandlers(swipe.panHandlers)
  }, [])

  return handlers
}

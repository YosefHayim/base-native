import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { ViewInstance } from 'react-native'

// Lower than this, a large drawing or a button that always shows leaves no room
// for the rest.
const LOW_SCREEN = 480

// How high the screen itself is, which can be lower than the window around it: a
// browser window on a laptop, or a phone on its side. Known before the first
// picture, so nothing jumps.
export function useScreenHeight() {
  const screen = useRef<ViewInstance>(null)
  const [height, setHeight] = useState(0)

  const measure = useCallback(function measure() {
    setHeight(screen.current?.offsetHeight ?? 0)
  }, [])

  useLayoutEffect(measure, [measure])

  return { screen, height, isLow: height > 0 && height < LOW_SCREEN, measure }
}

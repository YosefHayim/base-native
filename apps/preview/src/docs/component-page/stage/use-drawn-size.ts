import { type ComponentRef, useLayoutEffect, useRef, useState } from 'react'
import type { LayoutChangeEvent, View } from 'react-native'

import { readDrawnSize } from './drawn-size'
import type { StageRoom } from './stage-state'

// The size of a view, known before its drawing is seen, and kept up to date.
export function useDrawnSize() {
  const viewRef = useRef<ComponentRef<typeof View>>(null)
  const [size, setSize] = useState<StageRoom | null>(null)

  function keepSize(nextSize: StageRoom | null) {
    // What is hidden has no size, and keeps the last one.
    if (nextSize == null || nextSize.width == 0 || nextSize.height == 0) {
      return
    }

    setSize(function keepSameSize(knownSize) {
      const isSame =
        knownSize?.width == nextSize.width &&
        knownSize.height == nextSize.height

      if (isSame) {
        return knownSize
      }

      return nextSize
    })
  }

  useLayoutEffect(function measureBeforeDrawing() {
    keepSize(readDrawnSize(viewRef.current))
  })

  function measure({ nativeEvent }: LayoutChangeEvent) {
    const { width, height } = nativeEvent.layout

    keepSize({ width, height })
  }

  return { size, viewRef, measure }
}

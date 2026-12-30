import { type ComponentRef, useLayoutEffect, useRef, useState } from 'react'
import type { View } from 'react-native'

import type { TextLine } from './text-lines'

interface Box {
  left: number
  top: number
  width: number
  height: number
}

// The little of the browser that is used here. The kit is typed without it.
interface BrowserElement {
  firstElementChild: BrowserElement | null
  getBoundingClientRect: () => Box
  ownerDocument: {
    createRange: () => {
      selectNodeContents: (element: BrowserElement) => void
      getClientRects: () => ArrayLike<Box>
    }
  }
}

declare const ResizeObserver: new (
  onResize: () => void,
) => {
  observe: (element: BrowserElement) => void
  disconnect: () => void
}

// A browser doesn't tell where the lines are, so they are measured.
export function useTextLines() {
  const frameRef = useRef<ComponentRef<typeof View>>(null)
  const [lines, setLines] = useState<readonly TextLine[]>([])

  useLayoutEffect(function followTextSize() {
    const frame: unknown = frameRef.current

    if (isBrowserElement(frame) == false) {
      return
    }

    const element = frame.firstElementChild

    if (element == null) {
      return
    }

    function measureLines(measured: BrowserElement) {
      const words = measured.ownerDocument.createRange()

      words.selectNodeContents(measured)

      const place = measured.getBoundingClientRect()
      const lineBoxes = Array.from(words.getClientRects())

      const measuredLines = lineBoxes.map(function placeLine(lineBox) {
        return {
          x: lineBox.left - place.left,
          y: lineBox.top - place.top,
          width: lineBox.width,
          height: lineBox.height,
        }
      })

      setLines(measuredLines)
    }

    const watched = element
    const watcher = new ResizeObserver(function measureAgain() {
      measureLines(watched)
    })

    watcher.observe(watched)
    measureLines(watched)

    return function stopFollowing() {
      watcher.disconnect()
    }
  }, [])

  return { lines, frameRef, onTextLayout: undefined }
}

function isBrowserElement(element: unknown): element is BrowserElement {
  return (
    typeof element == 'object' &&
    element != null &&
    'getBoundingClientRect' in element
  )
}

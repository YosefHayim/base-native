import { type ComponentRef, type RefObject, useRef, useState } from 'react'
import type { TextLayoutEvent, View } from 'react-native'

export interface TextLine {
  // Counted from the left and the top of the words.
  x: number
  y: number
  width: number
  height: number
}

interface MeasuredText {
  lines: readonly TextLine[]
  // For the View around the words.
  frameRef: RefObject<ComponentRef<typeof View> | null>
  onTextLayout?: (event: TextLayoutEvent) => void
}

// Where each line of a text lies. A phone tells it by itself.
export function useTextLines(): MeasuredText {
  const frameRef = useRef<ComponentRef<typeof View>>(null)
  const [lines, setLines] = useState<readonly TextLine[]>([])

  function rememberLines(event: TextLayoutEvent) {
    setLines(event.nativeEvent.lines)
  }

  return { lines, frameRef, onTextLayout: rememberLines }
}

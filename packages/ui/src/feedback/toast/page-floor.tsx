import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { StyleSheet, View, type ViewInstance } from 'react-native'

import { readStatusBarHeight } from '../../device/status-bar-height'
import { useKeyboardTop } from '../../hooks/use-keyboard-top'
import { readCoveredHeight } from './places'
import { PAGE_FLOOR, SharedToastFloor } from './window'

interface PageToastFloorProps {
  children: ReactNode
}

// On a page the toasts stand on the keyboard while it is open. A sheet moves up
// by itself, and its toasts with it.
export function PageToastFloor({ children }: PageToastFloorProps) {
  const keyboardTop = useKeyboardTop()
  const bottomLine = useRef<ViewInstance>(null)
  const [pageBottom, setPageBottom] = useState(0)
  const height = readCoveredHeight(pageBottom, keyboardTop)

  function measureNewPage() {
    setPageBottom(readTop(bottomLine.current))
  }

  // The page can have moved since it was drawn.
  useLayoutEffect(
    function measureAgain() {
      if (keyboardTop != null) {
        setPageBottom(readTop(bottomLine.current))
      }
    },
    [keyboardTop],
  )

  return (
    <SharedToastFloor value={{ ...PAGE_FLOOR, height }}>
      <View
        collapsable={false}
        pointerEvents="none"
        ref={bottomLine}
        style={styles.bottomLine}
        onLayout={measureNewPage}
      />
      {children}
    </SharedToastFloor>
  )
}

// How far down the screen. Android measures a view from below the status bar,
// but the keyboard from the top of the screen.
function readTop(line: ViewInstance | null): number {
  if (line == null) {
    return 0
  }

  return line.getBoundingClientRect().top + readStatusBarHeight()
}

const styles = StyleSheet.create({
  bottomLine: {
    position: 'absolute',
    bottom: 0,
    start: 0,
    end: 0,
    height: 0,
  },
})

import { useEffect, useState } from 'react'
import { Platform } from 'react-native'

import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useSelectionMotion } from '../hooks/use-selection-motion'

export interface PanelWindow {
  isShown: boolean
  // Closed for the app, while its picture still shrinks.
  isClosing: boolean
  // Call this together with the change that closes the panel.
  shrinkWhenClosed: () => void
}

// A phone can only draw over the whole app in a window of its own, so that
// window stays for a moment. A browser draws the picture on the page instead.
export function usePanelWindow(isOpen: boolean): PanelWindow {
  const isMotionReduced = useReducedMotion()
  const selectionMotion = useSelectionMotion()
  const [isShrinking, setIsShrinking] = useState(false)
  const isClosing = isShrinking && isOpen == false

  // Opened again, or the app kept it open.
  if (isShrinking && isOpen) {
    setIsShrinking(false)
  }

  useEffect(
    function closeWindowSoon() {
      if (isClosing == false) {
        return
      }

      // A timer and not the movement, so the window can never get stuck.
      const closing = setTimeout(function closeWindow() {
        setIsShrinking(false)
      }, SHRINKING_MILLISECONDS)

      return function stopClosing() {
        clearTimeout(closing)
      }
    },
    [isClosing],
  )

  function shrinkWhenClosed() {
    const isStill = isMotionReduced || selectionMotion == 'classic'

    if (isStill || Platform.OS == 'web') {
      return
    }

    setIsShrinking(true)
  }

  return { isShown: isOpen || isClosing, isClosing, shrinkWhenClosed }
}

const SHRINKING_MILLISECONDS = 150

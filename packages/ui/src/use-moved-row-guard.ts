import { useLayoutEffect, useRef } from 'react'

// When a row goes away, the next one slides under a finger that was meant for
// the old one. Until everybody has seen that, no button in the rows works.
// The row names are the ids in their order, in one text.
export function useMovedRowGuard(rowNames: string) {
  const namesBefore = useRef(rowNames)
  const quietUntil = useRef(0)
  const isPressed = useRef(false)
  const isPressFromBefore = useRef(false)

  useLayoutEffect(
    function noticeMovement() {
      if (namesBefore.current == rowNames) {
        return
      }

      namesBefore.current = rowNames
      quietUntil.current = Date.now() + QUIET_MILLISECONDS
      isPressFromBefore.current = isPressed.current
    },
    [rowNames],
  )

  function startPress() {
    isPressed.current = true
    isPressFromBefore.current = false
  }

  // In a browser the click comes only after this, so it has to stay quiet.
  function endPress() {
    isPressed.current = false

    if (isPressFromBefore.current) {
      isPressFromBefore.current = false
      quietUntil.current = Date.now() + QUIET_MILLISECONDS
    }
  }

  function areRowsStill(): boolean {
    return isPressFromBefore.current == false && Date.now() > quietUntil.current
  }

  const pressParts = {
    onPointerDown: startPress,
    onPointerUp: endPress,
    onPointerCancel: endPress,
    onPointerLeave: endPress,
    onTouchStart: startPress,
    onTouchEnd: endPress,
    onTouchCancel: endPress,
  }

  return { areRowsStill, pressParts }
}

const QUIET_MILLISECONDS = 700

import { type PointerEvent, type RefObject, useRef } from 'react'

import { happenedInside } from './happened-inside'
import type { RowMotion } from './row-motion'

interface RowDrag {
  startX: number
  lastX: number
  lastTime: number
  pixelsPerSecond: number
  isDragging: boolean
}

// A finger moves a little even when it only wants to press.
const PRESS_WOBBLE = 6
const REMEMBERED_SPEED = 0.7
const FASTEST_THROW = 2600
const HELD_STILL_MILLISECONDS = 90

export function useRowDrag(motion: RefObject<RowMotion | null>) {
  const dragRef = useRef<RowDrag | null>(null)
  const hasJustDragged = useRef(false)

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (happenedInside(event) == false) {
      return
    }

    hasJustDragged.current = false

    if (event.button != 0) {
      return
    }

    dragRef.current = {
      startX: event.clientX,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      pixelsPerSecond: 0,
      isDragging: false,
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const drag = dragRef.current

    if (drag == null) {
      return
    }

    if (drag.isDragging == false) {
      if (Math.abs(event.clientX - drag.startX) < PRESS_WOBBLE) {
        return
      }

      drag.isDragging = true
      drag.lastX = event.clientX
      hasJustDragged.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
      motion.current?.hold('dragged')
    }

    const pixels = event.clientX - drag.lastX
    const seconds = Math.max(event.timeStamp - drag.lastTime, 1) / 1000

    drag.pixelsPerSecond =
      drag.pixelsPerSecond * REMEMBERED_SPEED +
      (pixels / seconds) * (1 - REMEMBERED_SPEED)
    drag.lastX = event.clientX
    drag.lastTime = event.timeStamp
    motion.current?.push(pixels)
  }

  function handlePointerEnd(event: PointerEvent<HTMLElement>) {
    const drag = dragRef.current

    dragRef.current = null

    if (drag == null || drag.isDragging == false) {
      return
    }

    const wasHeldStill =
      event.timeStamp - drag.lastTime > HELD_STILL_MILLISECONDS

    if (wasHeldStill == false) {
      const throwSpeed = Math.max(
        -FASTEST_THROW,
        Math.min(FASTEST_THROW, drag.pixelsPerSecond),
      )

      motion.current?.throwAt(throwSpeed)
    }

    motion.current?.release('dragged')
  }

  return {
    // A press at the end of a drag opens nothing.
    hasJustDragged,
    dragHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerEnd,
      onPointerCancel: handlePointerEnd,
    },
  }
}

import {
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useRef,
} from 'react'

import { happenedInside } from './happened-inside'
import type { RowMotion } from './row-motion'

interface Press {
  slot: Element
  x: number
  y: number
}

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

// What the browser says while only the left button, or a finger, is down.
const MAIN_BUTTON = 1

function findSlot(target: EventTarget): Element | null {
  if (target instanceof Element) {
    return target.closest('[data-slot]')
  }

  return null
}

export function useRowDrag(motion: RefObject<RowMotion | null>) {
  const dragRef = useRef<RowDrag | null>(null)
  const hasJustDragged = useRef(false)
  const pressRef = useRef<Press | null>(null)

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (happenedInside(event) == false) {
      return
    }

    hasJustDragged.current = false
    pressRef.current = null

    const slot = findSlot(event.target)

    if (slot != null) {
      pressRef.current = { slot, x: event.clientX, y: event.clientY }
    }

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

    // The row hears nothing of a button that is let go outside of it.
    if (event.buttons != MAIN_BUTTON) {
      handlePointerEnd(event)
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

  // The row may roll on under a still finger, so the part at the start of the
  // press counts. Whoever slides away to another part, or drags, opens nothing.
  function findPressedSlot(event: MouseEvent<HTMLElement>): Element | null {
    if (happenedInside(event) == false) {
      return null
    }

    // A screen reader presses a part without a finger.
    if (event.detail == 0) {
      return findSlot(event.target)
    }

    const press = pressRef.current

    if (press == null || hasJustDragged.current) {
      return null
    }

    const isStillOnPart = findSlot(event.target) == press.slot
    const distance = Math.hypot(
      event.clientX - press.x,
      event.clientY - press.y,
    )

    if (isStillOnPart || distance < PRESS_WOBBLE) {
      return press.slot
    }

    return null
  }

  return {
    findPressedSlot,
    dragHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerEnd,
      onPointerCancel: handlePointerEnd,
    },
  }
}

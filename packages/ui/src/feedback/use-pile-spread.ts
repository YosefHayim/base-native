import { type ComponentRef, useEffect, useRef, useState } from 'react'
import type { FocusEvent, PointerEvent, View } from 'react-native'

import { watchElsewhere } from '../device/leave-elsewhere'
import { isKeyboardFocus } from '../device/undo-focus'

// Whether the toasts of a pile stand one after the other. A mouse and the
// keyboard spread it while they are on it. A finger spreads it with a press,
// and it lies down again when nobody touches it for a while.
export function usePileSpread(toastCount: number) {
  const pileNode = useRef<ComponentRef<typeof View>>(null)
  const [isPointedAt, setIsPointedAt] = useState(false)
  const [isOpenedByFinger, setIsOpenedByFinger] = useState(false)
  // Each touch on the open pile gives the whole time again.
  const [touches, setTouches] = useState(0)

  // The mouse can't leave what is no longer there.
  if (toastCount == 0 && (isPointedAt || isOpenedByFinger)) {
    setIsPointedAt(false)
    setIsOpenedByFinger(false)
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: a touch starts the time again
  useEffect(
    function gatherAfterACalmTime() {
      if (isOpenedByFinger == false) {
        return
      }

      const calmTimer = setTimeout(function endCalmTime() {
        setIsOpenedByFinger(false)
      }, CALM_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(calmTimer)
      }
    },
    [isOpenedByFinger, touches],
  )

  useEffect(
    function gatherWhenLeft() {
      if (isOpenedByFinger == false) {
        return
      }

      return watchElsewhere(pileNode.current, function leave() {
        setIsOpenedByFinger(false)
      })
    },
    [isOpenedByFinger],
  )

  return {
    isSpread: isPointedAt || isOpenedByFinger,
    pileNode,
    openByFinger() {
      setIsOpenedByFinger(true)
    },
    pileHandlers: {
      onBlur() {
        setIsPointedAt(false)
      },
      // A press gives the focus too, but the focus of a pressed button that is
      // gone never leaves again.
      onFocus(event: FocusEvent) {
        if (isKeyboardFocus(event.target)) {
          setIsPointedAt(true)
        }
      },
      onPointerEnter(event: PointerEvent) {
        // A finger never leaves again, so only a mouse counts.
        if (event.nativeEvent.pointerType == 'mouse') {
          setIsPointedAt(true)
        }
      },
      onPointerLeave() {
        setIsPointedAt(false)
      },
      onTouchStart() {
        setTouches(touches + 1)
      },
    },
  }
}

const CALM_MILLISECONDS = 5000

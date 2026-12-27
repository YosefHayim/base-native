import { useEffect, useRef } from 'react'
import {
  type GestureResponderEvent,
  Platform,
  type PointerEvent,
  StyleSheet,
  View,
} from 'react-native'

interface TouchPlace {
  x: number
  y: number
}

interface ScatterTouchAreaProps {
  plotWidth: number
  isRightToLeft: boolean
  onTouch: (place: TouchPlace) => void
  onLeave: () => void
}

// After the finger lifts, so a short tap leaves time to read.
const LINGER_MILLISECONDS = 2600

// Listens without taking the touch, so the page under a finger still scrolls.
export function ScatterTouchArea({
  plotWidth,
  isRightToLeft,
  onTouch,
  onLeave,
}: ScatterTouchAreaProps) {
  const lingering = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(function forgetWhenGone() {
    return function stopLingering() {
      clearTimeout(lingering.current)
    }
  }, [])

  function touchAt(across: number, down: number) {
    clearTimeout(lingering.current)

    if (isRightToLeft) {
      onTouch({ x: plotWidth - across, y: down })
      return
    }

    onTouch({ x: across, y: down })
  }

  function leave() {
    clearTimeout(lingering.current)
    onLeave()
  }

  function leaveSoon() {
    clearTimeout(lingering.current)
    lingering.current = setTimeout(leave, LINGER_MILLISECONDS)
  }

  function followPointer({ nativeEvent }: PointerEvent) {
    touchAt(nativeEvent.offsetX, nativeEvent.offsetY)
  }

  function leavePointer({ nativeEvent }: PointerEvent) {
    if (nativeEvent.pointerType == 'touch') {
      leaveSoon()
      return
    }

    leave()
  }

  function followTouch({ nativeEvent }: GestureResponderEvent) {
    touchAt(nativeEvent.locationX, nativeEvent.locationY)
  }

  const pointerMoves = {
    onPointerDown: followPointer,
    onPointerMove: followPointer,
    onPointerLeave: leavePointer,
    onPointerCancel: leave,
  }

  const touchMoves = {
    onTouchStart: followTouch,
    onTouchMove: followTouch,
    onTouchEnd: leaveSoon,
    onTouchCancel: leave,
  }

  return (
    <View
      style={[StyleSheet.absoluteFill, looks.area]}
      {...(Platform.OS == 'web' && pointerMoves)}
      {...(Platform.OS != 'web' && touchMoves)}
    />
  )
}

const looks = StyleSheet.create({
  area: {
    touchAction: 'pan-y',
  },
})

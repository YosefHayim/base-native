import { type ComponentRef, useRef } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type PointerEvent,
  View,
} from 'react-native'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { readPlateLook } from './moving-plate'
import type { PressMovementProps } from './press-movement'

// The button leans towards the mouse, or towards the finger that holds it. The
// place that takes the touch never moves, so nobody misses the button.
export function Magnet({ children, ...press }: PressMovementProps) {
  const node = useRef<ComponentRef<typeof View>>(null)
  const leanAcross = useAnimatedValue(0)
  const leanDown = useAnimatedValue(0)
  const isMotionReduced = useReducedMotion()

  function springTo(across: number, down: number) {
    const useNativeDriver = canUseNativeDriver()

    Animated.spring(leanAcross, { toValue: across, useNativeDriver }).start()
    Animated.spring(leanDown, { toValue: down, useNativeDriver }).start()
  }

  function leanTowards(left: number, top: number) {
    const frame = node.current?.getBoundingClientRect()

    const isStill = isMotionReduced || press.isDisabled

    if (isStill || frame == null || Number.isFinite(left) == false) {
      return
    }

    const fromMiddleAcross = left - frame.left - frame.width / 2
    const fromMiddleDown = top - frame.top - frame.height / 2

    springTo(readLean(fromMiddleAcross), readLean(fromMiddleDown))
  }

  function handleTouch({ nativeEvent }: GestureResponderEvent) {
    leanTowards(nativeEvent.pageX, nativeEvent.pageY)
  }

  function handlePointerMove({ nativeEvent }: PointerEvent) {
    leanTowards(nativeEvent.clientX, nativeEvent.clientY)
  }

  function letGo() {
    springTo(0, 0)
  }

  return (
    <View
      onPointerLeave={letGo}
      onPointerMove={handlePointerMove}
      onTouchCancel={letGo}
      onTouchEnd={letGo}
      onTouchMove={handleTouch}
      onTouchStart={handleTouch}
      ref={node}
    >
      <Animated.View
        style={[
          readPlateLook(press),
          { transform: [{ translateX: leanAcross }, { translateY: leanDown }] },
        ]}
      >
        {children}
      </Animated.View>
    </View>
  )
}

function readLean(fromMiddle: number): number {
  const pull = fromMiddle * PULL_SHARE

  return Math.min(Math.max(pull, -FARTHEST_LEAN), FARTHEST_LEAN)
}

const PULL_SHARE = 0.2
const FARTHEST_LEAN = 6

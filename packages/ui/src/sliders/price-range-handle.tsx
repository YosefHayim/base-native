// One handle of a price range: its keys, its screen reader and how it grows
// under a finger.
import { type ReactNode, useEffect } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  type KeyDownEvent,
  Platform,
  type StyleProp,
  type ViewStyle,
} from 'react-native'

import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import {
  type PriceHandle,
  type PriceRangeValue,
  readActionSteps,
} from './price-range-rules'

interface RangeHandleProps {
  handle: PriceHandle
  held: boolean
  label: string
  limits: PriceRangeValue
  place: Animated.AnimatedInterpolation<number>
  price: number
  spokenPrice: string
  disabled: boolean
  onStep: (handle: PriceHandle, steps: number) => void
  style: StyleProp<ViewStyle>
  children: ReactNode
}

const HANDLE_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]
const HELD_SIZE = 1.14
const MANY_STEPS = 10

export function RangeHandle({
  handle,
  held,
  label,
  limits,
  place,
  price,
  spokenPrice,
  disabled,
  onStep,
  style,
  children,
}: RangeHandleProps) {
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()
  const size = useAnimatedValue(1)

  useEffect(
    function growUnderFinger() {
      let target = 1

      if (held && isMotionReduced == false) {
        target = HELD_SIZE
      }

      const growing = Animated.spring(size, {
        toValue: target,
        stiffness: 420,
        damping: 26,
        useNativeDriver: false,
      })

      growing.start()
    },
    [held, isMotionReduced, size],
  )

  function handleKeyDown(event: KeyDownEvent) {
    const steps = readKeySteps(event.nativeEvent.key, isRightToLeft)

    if (steps == 0 || disabled) {
      return
    }

    // The arrows would also scroll the page.
    event.preventDefault()
    onStep(handle, steps)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    const steps = readActionSteps(event.nativeEvent.actionName, disabled)

    if (steps == 0) {
      return
    }

    onStep(handle, steps)
  }

  // A phone takes only whole numbers here, so it gets the words alone.
  function describeForScreenReader() {
    if (Platform.OS == 'web') {
      const [lowestAllowed, highestAllowed] = limits

      return {
        'aria-valuemin': lowestAllowed,
        'aria-valuemax': highestAllowed,
        'aria-valuenow': price,
        'aria-valuetext': spokenPrice,
      }
    }

    return { 'aria-valuetext': spokenPrice }
  }

  function pickTabIndex() {
    if (disabled) {
      return -1
    }

    return 0
  }

  return (
    <Animated.View
      accessibilityActions={HANDLE_ACTIONS}
      accessibilityLabel={label}
      aria-disabled={disabled}
      {...describeForScreenReader()}
      accessible={true}
      onAccessibilityAction={handleAccessibilityAction}
      onKeyDown={handleKeyDown}
      role="slider"
      style={[style, { transform: [{ translateX: place }, { scale: size }] }]}
      tabIndex={pickTabIndex()}
    >
      {children}
    </Animated.View>
  )
}

function readKeySteps(key: string, isRightToLeft: boolean): number {
  let stepRight = 1

  if (isRightToLeft) {
    stepRight = -1
  }

  switch (key) {
    case 'ArrowRight':
      return stepRight

    case 'ArrowLeft':
      return -stepRight

    case 'ArrowUp':
      return 1

    case 'ArrowDown':
      return -1

    case 'PageUp':
      return MANY_STEPS

    case 'PageDown':
      return -MANY_STEPS

    case 'Home':
      return Number.NEGATIVE_INFINITY

    case 'End':
      return Number.POSITIVE_INFINITY
  }

  return 0
}

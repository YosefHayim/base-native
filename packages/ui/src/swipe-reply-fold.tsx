import { type ComponentProps, type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'

import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

interface FoldProps {
  open: boolean
  children: ReactNode
}

type FoldLook = ComponentProps<typeof Animated.View>['style']

interface InsideSize {
  width: number
  height: number
}

// Opens to the height of what is inside. Folded away it takes no room, so what
// lies around it moves along softly.
export function Fold({ open: isOpen, children }: FoldProps) {
  const isMotionReduced = useReducedMotion()
  const [fullSize, setFullSize] = useState<InsideSize>({ width: 0, height: 0 })
  // Open and still, it is an ordinary box that takes its size from its inside.
  const [isStill, setIsStill] = useState(isOpen)
  const [openness] = useState(function createOpenness() {
    return new Animated.Value(Number(isOpen))
  })

  if (isStill && isOpen == false) {
    setIsStill(false)
  }

  useEffect(
    function openOrFold() {
      const change = Animated.timing(openness, {
        toValue: Number(isOpen),
        duration: pickMotionMilliseconds(isMotionReduced, FOLD_MILLISECONDS),
        easing: Easing.out(Easing.cubic),
        // The height moves along, and that cannot run outside JavaScript.
        useNativeDriver: false,
      })

      change.start(function rest({ finished }) {
        if (finished && isOpen) {
          setIsStill(true)
        }
      })

      return function stopChange() {
        change.stop()
      }
    },
    [isMotionReduced, isOpen, openness],
  )

  function rememberSize(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setFullSize({ width, height })
  }

  const isMoving = isStill == false && fullSize.height > 0
  let foldLook: FoldLook = {
    height: pickFirstHeight(isOpen),
    opacity: openness,
  }

  if (isMoving) {
    foldLook = describeFold(openness, fullSize)
  }

  return (
    <Animated.View
      aria-hidden={isOpen == false}
      inert={isOpen == false}
      style={[looks.fold, foldLook]}
    >
      <View onLayout={rememberSize} style={isMoving && looks.measuredInside}>
        {children}
      </View>
    </Animated.View>
  )
}

const FOLD_MILLISECONDS = 260

function describeFold(openness: Animated.Value, fullSize: InsideSize) {
  const height = openness.interpolate({
    inputRange: [0, 1],
    outputRange: [0, fullSize.height],
  })

  // The inside is out of the flow while it moves, so it can't hold the width.
  return { height, minWidth: fullSize.width, opacity: openness }
}

function pickFirstHeight(isOpen: boolean) {
  if (isOpen) {
    return 'auto'
  }

  return 0
}

const looks = StyleSheet.create({
  fold: {
    overflow: 'hidden',
  },
  // A phone squeezes what lies in a low box, and would then measure too little.
  // Out of its flow, the inside keeps its own height while the box opens.
  measuredInside: {
    position: 'absolute',
    top: 0,
    start: 0,
    end: 0,
  },
})

import { type ReactNode, useEffect, useState } from 'react'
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

interface FoldMoment {
  openness: Animated.Value
  fullHeight: number
  isOpen: boolean
}

// Opens to the height of what is inside. Folded away it takes no room, so what
// lies around it moves along softly.
export function Fold({ open: isOpen, children }: FoldProps) {
  const isMotionReduced = useReducedMotion()
  const [fullHeight, setFullHeight] = useState(0)
  const [openness] = useState(function createOpenness() {
    return new Animated.Value(Number(isOpen))
  })

  useEffect(
    function openOrFold() {
      const change = Animated.timing(openness, {
        toValue: Number(isOpen),
        duration: pickMotionMilliseconds(isMotionReduced, FOLD_MILLISECONDS),
        easing: Easing.out(Easing.cubic),
        // The height moves along, and that cannot run outside JavaScript.
        useNativeDriver: false,
      })

      change.start()

      return function stopChange() {
        change.stop()
      }
    },
    [isMotionReduced, isOpen, openness],
  )

  function rememberHeight(event: LayoutChangeEvent) {
    setFullHeight(event.nativeEvent.layout.height)
  }

  return (
    <Animated.View
      aria-hidden={isOpen == false}
      inert={isOpen == false}
      style={[looks.fold, describeFold({ openness, fullHeight, isOpen })]}
    >
      <View
        onLayout={rememberHeight}
        style={fullHeight > 0 && looks.measuredInside}
      >
        {children}
      </View>
    </Animated.View>
  )
}

const FOLD_MILLISECONDS = 260

function describeFold({ openness, fullHeight, isOpen }: FoldMoment) {
  if (fullHeight == 0) {
    return { height: pickFirstHeight(isOpen), opacity: openness }
  }

  const height = openness.interpolate({
    inputRange: [0, 1],
    outputRange: [0, fullHeight],
  })

  return { height, opacity: openness }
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

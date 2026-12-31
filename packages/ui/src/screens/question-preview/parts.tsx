import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  Keyboard,
  type LayoutChangeEvent,
  type StyleProp,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native'

import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { pickPreviewHeight } from '../questions-screen/rules'

// How high the picture may be on this screen. The screen reports its height with
// rememberScreenHeight.
export function usePreviewHeight(isFinished: boolean) {
  const windowSize = useWindowDimensions()
  const [screenHeight, setScreenHeight] = useState(windowSize.height)
  const keyboardHeight = useKeyboardHeight()
  const previewHeight = pickPreviewHeight(
    screenHeight - keyboardHeight,
    isFinished,
  )

  function rememberScreenHeight(event: LayoutChangeEvent) {
    setScreenHeight(event.nativeEvent.layout.height)
  }

  return { previewHeight, rememberScreenHeight }
}

// How far the keyboard covers the screen.
function useKeyboardHeight(): number {
  const [keyboardHeight, setKeyboardHeight] = useState(0)

  useEffect(function followKeyboard() {
    const opening = Keyboard.addListener(
      'keyboardDidShow',
      function rememberHeight({ endCoordinates }) {
        setKeyboardHeight(endCoordinates.height)
      },
    )
    const closing = Keyboard.addListener(
      'keyboardDidHide',
      function forgetHeight() {
        setKeyboardHeight(0)
      },
    )

    return function stopFollowing() {
      opening.remove()
      closing.remove()
    }
  }, [])

  return keyboardHeight
}

interface PreviewRoomProps {
  fullHeight: number
  style: StyleProp<ViewStyle>
  children: ReactNode
}

// Gives way when the keyboard opens, and takes the screen at the end. It is only
// to look at, so a screen reader passes it.
export function PreviewRoom({ fullHeight, style, children }: PreviewRoomProps) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const height = useAnimatedValue(fullHeight)

  useEffect(
    function growToHeight() {
      if (isMotionReduced) {
        height.setValue(fullHeight)
        return
      }

      // The height of a view can't move on the native driver.
      Animated.timing(height, {
        toValue: fullHeight,
        duration: 420 * timeScale,
        easing: Easing.bezier(0.2, 0.8, 0.2, 1),
        useNativeDriver: false,
      }).start()
    },
    [height, isMotionReduced, fullHeight, timeScale],
  )

  return (
    <Animated.View
      accessibilityElementsHidden
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[style, { height }]}
    >
      {children}
    </Animated.View>
  )
}

import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  I18nManager,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { useDirection } from './direction'
import { canUseNativeDriver } from './native-driver'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { useReducedMotion } from './use-reduced-motion'

export type ShimmerTextSize = 'sm' | 'md' | 'lg'

interface ShimmerTextProps {
  children: string
  active?: boolean
  size?: ShimmerTextSize
  style?: StyleProp<ViewStyle>
}

interface PassingLightProps {
  text: string
  textWidth: number
  size: ShimmerTextSize
}

interface LightPath {
  textWidth: number
  isRightToLeft: boolean
}

export function ShimmerText({
  children,
  active: isActive = true,
  size = 'md',
  style,
}: ShimmerTextProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [textWidth, setTextWidth] = useState(0)
  const isLightPassing = isActive && textWidth > 0 && isMotionReduced == false

  function measureText(event: LayoutChangeEvent) {
    setTextWidth(event.nativeEvent.layout.width)
  }

  return (
    <View style={[looks.frame, style]}>
      <View onLayout={measureText}>
        <Text
          accessibilityLiveRegion="polite"
          style={[pickLetters(size, looks), looks.restingInk]}
        >
          {children}
        </Text>

        {isLightPassing && (
          <PassingLight size={size} text={children} textWidth={textWidth} />
        )}
      </View>
    </View>
  )
}

// The light is the same words in a brighter ink, seen through a window that
// moves. The words inside move back by the same amount, so they stand still.
function PassingLight({ text, textWidth, size }: PassingLightProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useDirection() == 'rtl' || I18nManager.isRTL
  const { lightStart, lightEnd } = planLightPath({ textWidth, isRightToLeft })
  const [passed] = useState(function createPassed() {
    return new Animated.Value(0)
  })

  useEffect(
    function passAgainAndAgain() {
      const pass = Animated.timing(passed, {
        toValue: 1,
        duration: PASS_MILLISECONDS,
        easing: Easing.linear,
        useNativeDriver: canUseNativeDriver(),
      })

      const passes = Animated.loop(pass)

      passes.start()

      return function stopPasses() {
        passes.stop()
      }
    },
    [passed],
  )

  const windowShift = passed.interpolate({
    inputRange: [0, MOVING_SHARE, 1],
    outputRange: [lightStart, lightEnd, lightEnd],
  })

  function showLightLayer(inset: number) {
    const farEdge = LIGHT_WIDTH - inset - textWidth

    const wordsShift = passed.interpolate({
      inputRange: [0, MOVING_SHARE, 1],
      outputRange: [
        -lightStart - farEdge,
        -lightEnd - farEdge,
        -lightEnd - farEdge,
      ],
    })

    return (
      <View
        key={inset}
        style={[looks.window, { transform: [{ translateX: inset }] }]}
      >
        <View
          style={[
            looks.window,
            { transform: [{ translateX: farEdge - inset }] },
          ]}
        >
          <Animated.View
            style={[looks.layer, { transform: [{ translateX: wordsShift }] }]}
          >
            <Text style={[pickLetters(size, looks), looks.lightInk]}>
              {text}
            </Text>
          </Animated.View>
        </View>
      </View>
    )
  }

  return (
    <View aria-hidden pointerEvents="none" style={looks.window}>
      <Animated.View
        style={[looks.window, { transform: [{ translateX: windowShift }] }]}
      >
        {LIGHT_LAYER_INSETS.map(showLightLayer)}
      </Animated.View>
    </View>
  )
}

const LIGHT_WIDTH = 72

// Each layer is narrower than the one below, so the light gets soft edges.
const LIGHT_LAYER_INSETS = [0, 5, 10, 15, 20, 25, 30]

const PASS_MILLISECONDS = 2200

// The rest of the time is a pause before the next pass.
const MOVING_SHARE = 0.75

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'flex-start',
    },
    layer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    window: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
    },
    lettersSmall: {
      fontSize: theme.labelSize,
      fontWeight: '500',
      lineHeight: theme.labelSize * 1.5,
    },
    lettersMedium: {
      fontSize: theme.bodySize,
      fontWeight: '500',
      lineHeight: theme.bodySize * 1.5,
    },
    lettersLarge: {
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
      letterSpacing: -0.6,
      lineHeight: theme.pageTitleSize * 1.25,
    },
    restingInk: {
      color: theme.mutedForeground,
    },
    lightInk: {
      color: theme.primaryInk,
      opacity: 0.35,
      userSelect: 'none',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickLetters(size: ShimmerTextSize, looks: Looks) {
  switch (size) {
    case 'sm':
      return looks.lettersSmall

    case 'md':
      return looks.lettersMedium

    case 'lg':
      return looks.lettersLarge
  }
}

// The light starts and ends outside the words, on the side where reading starts.
export function planLightPath({ textWidth, isRightToLeft }: LightPath) {
  if (isRightToLeft) {
    return { lightStart: textWidth, lightEnd: -LIGHT_WIDTH }
  }

  return { lightStart: -LIGHT_WIDTH, lightEnd: textWidth }
}

prepareLooks(describeLooks)

// How a shimmering text works. How it looks is in shimmer-text.tsx.
import { useMemo, useState } from 'react'
import {
  I18nManager,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useDirection } from '../../design/direction'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { Text } from '../../words-and-labels/text/text'
import { EndlessMove } from '../endless-move/endless-move'
import type { MoveStop } from '../endless-move/stops'

export type ShimmerTextSize = 'sm' | 'md' | 'lg'

export interface ShimmerTextProps {
  children: string
  active?: boolean
  size?: ShimmerTextSize
  style?: StyleProp<ViewStyle>
}

interface ShimmerTextRootProps extends ShimmerTextProps {
  frameStyle: StyleProp<ViewStyle>
  letterStyles: Record<ShimmerTextSize, TextStyle>
  restingStyle: StyleProp<TextStyle>
  lightStyle: StyleProp<TextStyle>
  passMilliseconds: number
  pauseMilliseconds: number
}

interface PassingLightProps {
  text: string
  textWidth: number
  textStyle: StyleProp<TextStyle>
  passMilliseconds: number
  pauseMilliseconds: number
}

interface LightPath {
  textWidth: number
  isRightToLeft: boolean
}

interface LightPass {
  start: number
  end: number
  passMilliseconds: number
  pauseMilliseconds: number
}

const LIGHT_WIDTH = 72

// Each layer is narrower than the one below, so the light gets soft edges.
const LIGHT_LAYER_INSETS = [0, 5, 10, 15, 20, 25, 30]

export function ShimmerTextRoot({
  children,
  active: isActive = true,
  size = 'md',
  style,
  frameStyle,
  letterStyles,
  restingStyle,
  lightStyle,
  passMilliseconds,
  pauseMilliseconds,
}: ShimmerTextRootProps) {
  const isMotionReduced = useReducedMotion()
  const [textWidth, setTextWidth] = useState(0)
  const isLightPassing = isActive && textWidth > 0 && isMotionReduced == false

  function measureText(event: LayoutChangeEvent) {
    setTextWidth(event.nativeEvent.layout.width)
  }

  return (
    <View style={[frameStyle, style]}>
      <View onLayout={measureText}>
        <Text
          accessibilityLiveRegion="polite"
          style={[letterStyles[size], restingStyle]}
        >
          {children}
        </Text>

        {isLightPassing && (
          <PassingLight
            passMilliseconds={passMilliseconds}
            pauseMilliseconds={pauseMilliseconds}
            text={children}
            textStyle={[letterStyles[size], lightStyle]}
            textWidth={textWidth}
          />
        )}
      </View>
    </View>
  )
}

// The light is the same words in a brighter ink, seen through a window that
// moves. The words inside move back by the same amount, so they stand still.
function PassingLight({
  text,
  textWidth,
  textStyle,
  passMilliseconds,
  pauseMilliseconds,
}: PassingLightProps) {
  const isRightToLeft = useDirection() == 'rtl' || I18nManager.isRTL
  const { windowStops, wordsStops } = useMemo(
    function planPass() {
      const { lightStart, lightEnd } = planLightPath({
        textWidth,
        isRightToLeft,
      })
      const times = { passMilliseconds, pauseMilliseconds }

      return {
        windowStops: planStops({ start: lightStart, end: lightEnd, ...times }),
        wordsStops: planStops({ start: -lightStart, end: -lightEnd, ...times }),
      }
    },
    [isRightToLeft, textWidth, passMilliseconds, pauseMilliseconds],
  )

  function showLightLayer(inset: number) {
    const farEdge = LIGHT_WIDTH - inset - textWidth

    return (
      <View
        key={inset}
        style={[styles.window, { transform: [{ translateX: inset }] }]}
      >
        <View
          style={[
            styles.window,
            { transform: [{ translateX: farEdge - inset }] },
          ]}
        >
          <View
            style={[styles.layer, { transform: [{ translateX: -farEdge }] }]}
          >
            <EndlessMove stops={wordsStops} style={styles.layer}>
              <Text style={textStyle}>{text}</Text>
            </EndlessMove>
          </View>
        </View>
      </View>
    )
  }

  return (
    <View aria-hidden pointerEvents="none" style={styles.window}>
      <EndlessMove stops={windowStops} style={styles.window}>
        {LIGHT_LAYER_INSETS.map(showLightLayer)}
      </EndlessMove>
    </View>
  )
}

// The last way goes nowhere: that is the pause before the next pass.
function planStops({
  start,
  end,
  passMilliseconds,
  pauseMilliseconds,
}: LightPass): MoveStop[] {
  return [
    { translateX: start },
    { translateX: end, milliseconds: passMilliseconds },
    { translateX: end, milliseconds: pauseMilliseconds },
  ]
}

// The light starts and ends outside the words, on the side where reading starts.
export function planLightPath({ textWidth, isRightToLeft }: LightPath) {
  if (isRightToLeft) {
    return { lightStart: textWidth, lightEnd: -LIGHT_WIDTH }
  }

  return { lightStart: -LIGHT_WIDTH, lightEnd: textWidth }
}

const styles = StyleSheet.create({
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
})

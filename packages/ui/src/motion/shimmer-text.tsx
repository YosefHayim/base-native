import { useMemo, useState } from 'react'
import {
  I18nManager,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useDirection } from '../design/direction'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text'
import { EndlessMove } from './endless-move'
import type { MoveStop } from './endless-move-stops'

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
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const [textWidth, setTextWidth] = useState(0)
  const isLightPassing = isActive && textWidth > 0 && isMotionReduced == false

  function measureText(event: LayoutChangeEvent) {
    setTextWidth(event.nativeEvent.layout.width)
  }

  return (
    <View style={[styles.frame, style]}>
      <View onLayout={measureText}>
        <Text
          accessibilityLiveRegion="polite"
          style={[pickLetters(size, styles), styles.restingInk]}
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
  const styles = useStyles(createStyles)
  const isRightToLeft = useDirection() == 'rtl' || I18nManager.isRTL
  const { windowStops, wordsStops } = useMemo(
    function planPass() {
      const { lightStart, lightEnd } = planLightPath({
        textWidth,
        isRightToLeft,
      })

      return {
        windowStops: planStops(lightStart, lightEnd),
        wordsStops: planStops(-lightStart, -lightEnd),
      }
    },
    [isRightToLeft, textWidth],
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
              <Text style={[pickLetters(size, styles), styles.lightInk]}>
                {text}
              </Text>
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
function planStops(start: number, end: number): MoveStop[] {
  return [
    { translateX: start },
    { translateX: end, milliseconds: PASS_MILLISECONDS },
    { translateX: end, milliseconds: PAUSE_MILLISECONDS },
  ]
}

const LIGHT_WIDTH = 72

// Each layer is narrower than the one below, so the light gets soft edges.
const LIGHT_LAYER_INSETS = [0, 5, 10, 15, 20, 25, 30]

const PASS_MILLISECONDS = 1650
const PAUSE_MILLISECONDS = 550

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: design.labelSize * 1.5,
    },
    lettersMedium: {
      fontSize: design.bodySize,
      fontWeight: '500',
      lineHeight: design.bodySize * 1.5,
    },
    lettersLarge: {
      fontSize: design.pageTitleSize,
      fontWeight: '600',
      letterSpacing: -0.6,
      lineHeight: design.pageTitleSize * 1.25,
    },
    restingInk: {
      color: design.mutedForeground,
    },
    lightInk: {
      color: design.primaryInk,
      opacity: 0.35,
      userSelect: 'none',
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickLetters(size: ShimmerTextSize, styles: Styles) {
  switch (size) {
    case 'sm':
      return styles.lettersSmall

    case 'md':
      return styles.lettersMedium

    case 'lg':
      return styles.lettersLarge
  }
}

// The light starts and ends outside the words, on the side where reading starts.
export function planLightPath({ textWidth, isRightToLeft }: LightPath) {
  if (isRightToLeft) {
    return { lightStart: textWidth, lightEnd: -LIGHT_WIDTH }
  }

  return { lightStart: -LIGHT_WIDTH, lightEnd: textWidth }
}

prepareStyles(createStyles)

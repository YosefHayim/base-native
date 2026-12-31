import { type ReactNode, useEffect } from 'react'
import {
  Animated,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
} from 'react-native'

import type { Design } from '../design/design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { keepsLeftOnLeft } from '../device/keeps-left-on-left'
import { canUseNativeDriver } from '../device/native-driver'
import { useTextLines } from '../device/text-lines'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Text } from '../words-and-labels/text/text'

interface CrossedOutTextProps {
  children: ReactNode
  crossedOut: boolean
  style?: StyleProp<TextStyle>
}

const CROSSING_MILLISECONDS = 200
const UNCROSSING_MILLISECONDS = 120
const LINE_THICKNESS = 1.5

// Words that get a line through them, such as a finished task.
export function CrossedOutText({
  children,
  crossedOut,
  style,
}: CrossedOutTextProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()
  const crossedShare = useAnimatedValue(Number(crossedOut))
  const { lines, frameRef, onTextLayout } = useTextLines()

  useEffect(
    function drawLines() {
      let milliseconds = UNCROSSING_MILLISECONDS

      if (crossedOut) {
        milliseconds = CROSSING_MILLISECONDS
      }

      const drawing = Animated.timing(crossedShare, {
        toValue: Number(crossedOut),
        duration: milliseconds * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      drawing.start()

      return function stopDrawing() {
        drawing.stop()
      }
    },
    [crossedShare, crossedOut, timeScale],
  )

  // A line grows from the side where reading starts.
  let startSide = -1

  if (isRightToLeft) {
    startSide = 1
  }

  return (
    <View ref={frameRef} style={styles.root}>
      <Text
        onTextLayout={onTextLayout}
        style={[styles.words, style, crossedOut && styles.crossedWords]}
      >
        {children}
      </Text>

      {/* Right to left would swap left and right, and the lines are measured. */}
      <View
        aria-hidden={true}
        pointerEvents="none"
        style={[styles.lines, keepsLeftOnLeft()]}
      >
        {lines.map(function drawLine(line) {
          const shift = crossedShare.interpolate({
            inputRange: [0, 1],
            outputRange: [(startSide * line.width) / 2, 0],
          })

          const place = {
            left: line.x,
            top: line.y + line.height / 2,
            width: line.width,
            transform: [{ translateX: shift }, { scaleX: crossedShare }],
          }

          return (
            <Animated.View
              key={`${line.x} ${line.y}`}
              style={[styles.line, place]}
            />
          )
        })}
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      flexShrink: 1,
    },
    words: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    crossedWords: {
      color: design.mutedForeground,
    },
    lines: {
      ...StyleSheet.absoluteFill,
    },
    line: {
      position: 'absolute',
      height: LINE_THICKNESS,
      backgroundColor: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)

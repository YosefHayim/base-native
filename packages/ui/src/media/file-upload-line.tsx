import { useEffect } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'

interface ArrivalLineProps {
  fileName: string
  // From 0 to 100.
  progress: number
  hasFailed: boolean
}

// The line under a file. Its ink goes as far as the file has arrived.
export function ArrivalLine({
  fileName,
  progress,
  hasFailed,
}: ArrivalLineProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const arrived = useAnimatedValue(progress)

  useEffect(
    function drawFurther() {
      const drawing = Animated.timing(arrived, {
        toValue: progress,
        duration: DRAWING_MILLISECONDS * timeScale,
        // The native driver can't change a width.
        useNativeDriver: false,
      })

      drawing.start()

      return function stopDrawing() {
        drawing.stop()
      }
    },
    [arrived, progress, timeScale],
  )

  const width = arrived.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  })

  return (
    <View
      accessibilityLabel={fileName}
      accessibilityRole="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      style={styles.line}
    >
      <Animated.View
        style={[styles.ink, hasFailed && styles.stoppedInk, { width }]}
      />
    </View>
  )
}

const DRAWING_MILLISECONDS = 200
const LINE_WIDTH = 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    line: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 0,
      height: LINE_WIDTH,
      backgroundColor: design.border,
    },
    ink: {
      height: LINE_WIDTH,
      backgroundColor: design.foreground,
    },
    stoppedInk: {
      backgroundColor: design.destructive,
    },
  })

  return styles
}

prepareStyles(createStyles)

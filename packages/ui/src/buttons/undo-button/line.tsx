import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import {
  drawHalfOutline,
  type OutlineSide,
  readHalfOutlineLength,
} from './undo-button-outline'

interface UndoButtonLineProps {
  isCounting: boolean
  seconds: number
  secondsLeft: number
  height: number
  cornerRadius: number
  color: string
}

// Two halves of one line. Both start at the middle of the lower edge and get
// shorter, so the line closes evenly on both sides.
export function UndoButtonLine({
  isCounting,
  seconds,
  secondsLeft,
  height,
  cornerRadius,
  color,
}: UndoButtonLineProps) {
  const isMotionReduced = useReducedMotion()
  const [width, setWidth] = useState(0)
  const [closedShare, setClosedShare] = useState(0)
  const closed = useAnimatedValue(0)

  useEffect(
    function followClosing() {
      const follower = closed.addListener(function redrawLine({ value }) {
        setClosedShare(value)
      })

      return function stopFollowing() {
        closed.removeListener(follower)
      }
    },
    [closed],
  )

  useEffect(
    function closeSmoothly() {
      if (isCounting == false || isMotionReduced) {
        return
      }

      closed.setValue(0)

      // The length of a line can't move on the native driver.
      const closing = Animated.timing(closed, {
        toValue: 1,
        duration: seconds * 1000,
        easing: Easing.linear,
        useNativeDriver: false,
      })

      closing.start()

      return function stopClosing() {
        closing.stop()
      }
    },
    [closed, isCounting, isMotionReduced, seconds],
  )

  useEffect(
    function closeInStillSteps() {
      if (isCounting && isMotionReduced) {
        closed.setValue(1 - secondsLeft / seconds)
      }
    },
    [closed, isCounting, isMotionReduced, seconds, secondsLeft],
  )

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  const shape = { width, height, cornerRadius, lineWidth: LINE_WIDTH }
  const halfLength = readHalfOutlineLength(shape)

  function drawHalf(side: OutlineSide) {
    return (
      <Path
        d={drawHalfOutline(shape, side)}
        key={side}
        stroke={color}
        strokeDasharray={[halfLength, halfLength]}
        strokeDashoffset={halfLength * closedShare}
        strokeLinecap="round"
        strokeWidth={LINE_WIDTH}
      />
    )
  }

  return (
    <View onLayout={rememberWidth} style={styles.line}>
      {width > 0 && (
        // The measured width is rounded, so the picture stretches the last bit.
        <Svg
          fill="none"
          height="100%"
          preserveAspectRatio="none"
          style={styles.picture}
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
        >
          {BOTH_SIDES.map(drawHalf)}
        </Svg>
      )}
    </View>
  )
}

const BOTH_SIDES: readonly OutlineSide[] = ['left', 'right']
const LINE_WIDTH = 2

const styles = StyleSheet.create({
  line: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
  // A browser would cut off the part of the line on the last, broken pixel.
  picture: {
    overflow: 'visible',
  },
})

import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
} from 'react-native'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text/text'

interface DigitReelProps {
  digit: number
  startsAtZero: boolean
  isRising: boolean
  rowHeight: number
  letterStyle: StyleProp<TextStyle>
  milliseconds: number
  // The number changes so fast that the reel has to keep up.
  isHurried: boolean
}

interface ReelTurn {
  from: number
  digit: number
  isRising: boolean
}

export function DigitReel({
  digit,
  startsAtZero,
  isRising,
  rowHeight,
  letterStyle,
  milliseconds,
  isHurried,
}: DigitReelProps) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [firstDigit] = useState(pickFirstDigit(digit, startsAtZero))
  const reelTarget = useRef(firstDigit)
  const isRolling = useRef(false)
  const reelPosition = useAnimatedValue(firstDigit)

  useEffect(
    function rollToDigit() {
      const nextTarget = findNextTurn({
        from: reelTarget.current,
        digit,
        isRising,
      })

      const isOvertaken = isHurried && isRolling.current

      if (nextTarget == reelTarget.current && isOvertaken == false) {
        return
      }

      reelTarget.current = nextTarget

      if (isMotionReduced) {
        reelPosition.setValue(nextTarget)
        return
      }

      let rollMilliseconds = milliseconds * timeScale

      if (isHurried) {
        rollMilliseconds = CATCH_UP_MILLISECONDS
      }

      const roll = Animated.timing(reelPosition, {
        toValue: nextTarget,
        duration: rollMilliseconds,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      isRolling.current = true

      roll.start(function rememberRest({ finished }) {
        if (finished) {
          isRolling.current = false
        }
      })
    },
    [
      digit,
      isHurried,
      isMotionReduced,
      isRising,
      milliseconds,
      reelPosition,
      timeScale,
    ],
  )

  // The position only counts on, and the reel shows what is left after full
  // turns. So 9 rolls on to 0, and a roll can start in the middle of another.
  const reelShift = Animated.modulo(reelPosition, DIGIT_COUNT).interpolate({
    inputRange: [0, DIGIT_COUNT],
    outputRange: [0, -DIGIT_COUNT * rowHeight],
  })

  return (
    <View style={[styles.reelWindow, { height: rowHeight }]}>
      <Animated.View style={{ transform: [{ translateY: reelShift }] }}>
        {REEL_ROWS.map(function showReelRow(row) {
          return (
            <View key={row} style={{ height: rowHeight }}>
              <Text
                allowFontScaling={false}
                style={[letterStyle, styles.digit, { lineHeight: rowHeight }]}
              >
                {row % DIGIT_COUNT}
              </Text>
            </View>
          )
        })}
      </Animated.View>
    </View>
  )
}

const CATCH_UP_MILLISECONDS = 120
const DIGIT_COUNT = 10

// Zero is there twice, so the roll from 9 to 0 has no gap.
const REEL_ROWS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

const styles = StyleSheet.create({
  reelWindow: {
    overflow: 'hidden',
  },
  digit: {
    textAlign: 'center',
  },
})

function pickFirstDigit(digit: number, startsAtZero: boolean): number {
  if (startsAtZero) {
    return 0
  }

  return digit
}

export function findNextTurn({ from, digit, isRising }: ReelTurn): number {
  const digitOnTop = from - Math.floor(from / DIGIT_COUNT) * DIGIT_COUNT
  const rowsUp = (digit - digitOnTop + DIGIT_COUNT) % DIGIT_COUNT
  const rowsDown = (digitOnTop - digit + DIGIT_COUNT) % DIGIT_COUNT

  if (isRising) {
    return from + rowsUp
  }

  return from - rowsDown
}

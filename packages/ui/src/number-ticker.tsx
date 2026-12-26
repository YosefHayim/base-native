import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  Platform,
  type StyleProp,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'

import { canUseNativeDriver } from './native-driver'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { useReducedMotion } from './use-reduced-motion'

export type NumberTickerSize = 'sm' | 'md' | 'lg'

// React Native's View types omit dir. React Native Web gives it to the element.
declare module 'react-native' {
  interface ViewProps {
    dir?: 'ltr' | 'rtl'
  }
}

interface NumberTickerProps {
  value: number
  format?: (value: number) => string
  size?: NumberTickerSize
  style?: StyleProp<ViewStyle>
}

interface DigitReelProps {
  digit: number
  startsAtZero: boolean
  isRising: boolean
  rowHeight: number
  fontSize: number
}

interface ReelTurn {
  from: number
  digit: number
  isRising: boolean
}

interface NumberPiece {
  place: number
  character: string
  isDigit: boolean
}

export function NumberTicker({
  value,
  format = writeWithCommas,
  size = 'md',
  style,
}: NumberTickerProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const { fontScale } = useWindowDimensions()

  const [change, setChange] = useState({
    value,
    isRising: true,
    hasChanged: false,
  })

  if (Object.is(change.value, value) == false) {
    setChange({ value, isRising: value > change.value, hasChanged: true })
  }

  const text = format(value)
  const pieces = splitIntoPieces(text)

  // The font grows with the phone's text size here, and not by itself, so a row
  // of the reel is always exactly as high as its digit.
  const fontSize = Math.round(pickFontSize(size, theme) * fontScale)
  const rowHeight = Math.round(fontSize * LINE_HEIGHT_SHARE)
  const letterSize = { fontSize, lineHeight: rowHeight }

  function showPiece(piece: NumberPiece) {
    if (piece.isDigit) {
      return (
        <DigitReel
          digit={Number(piece.character)}
          fontSize={fontSize}
          isRising={change.isRising}
          key={piece.place}
          rowHeight={rowHeight}
          startsAtZero={change.hasChanged}
        />
      )
    }

    return (
      <Text
        allowFontScaling={false}
        key={piece.place}
        style={[looks.letters, letterSize]}
      >
        {piece.character}
      </Text>
    )
  }

  return (
    <View style={[looks.frame, style]}>
      <View
        aria-hidden
        dir="ltr"
        style={[looks.pieces, { height: rowHeight }, pickPhoneDirection()]}
      >
        {pieces.map(showPiece)}
      </View>

      <Text
        accessibilityLiveRegion="polite"
        allowFontScaling={false}
        numberOfLines={1}
        style={[looks.letters, letterSize, looks.spokenText]}
      >
        {text}
      </Text>
    </View>
  )
}

function DigitReel({
  digit,
  startsAtZero,
  isRising,
  rowHeight,
  fontSize,
}: DigitReelProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [firstDigit] = useState(pickFirstDigit(digit, startsAtZero))
  const reelTarget = useRef(firstDigit)
  const [reelPosition] = useState(function createReelPosition() {
    return new Animated.Value(firstDigit)
  })

  useEffect(
    function rollToDigit() {
      const nextTarget = findNextTurn({
        from: reelTarget.current,
        digit,
        isRising,
      })

      reelTarget.current = nextTarget

      if (isMotionReduced) {
        reelPosition.setValue(nextTarget)
        return
      }

      const roll = Animated.timing(reelPosition, {
        toValue: nextTarget,
        duration: ROLL_MILLISECONDS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      roll.start()
    },
    [digit, isMotionReduced, isRising, reelPosition],
  )

  // The position only counts on, and the reel shows what is left after full
  // turns. So 9 rolls on to 0, and a roll can start in the middle of another.
  const reelShift = Animated.modulo(reelPosition, DIGIT_COUNT).interpolate({
    inputRange: [0, DIGIT_COUNT],
    outputRange: [0, -DIGIT_COUNT * rowHeight],
  })

  return (
    <View style={[looks.reelWindow, { height: rowHeight }]}>
      <Animated.View style={{ transform: [{ translateY: reelShift }] }}>
        {REEL_ROWS.map(function showReelRow(row) {
          return (
            <View key={row} style={{ height: rowHeight }}>
              <Text
                allowFontScaling={false}
                style={[
                  looks.letters,
                  looks.digit,
                  { fontSize, lineHeight: rowHeight },
                ]}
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

const ROLL_MILLISECONDS = 700
const LINE_HEIGHT_SHARE = 1.2
const DIGIT_COUNT = 10

// Zero is there twice, so the roll from 9 to 0 has no gap.
const REEL_ROWS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'flex-start',
    },
    pieces: {
      flexDirection: 'row',
      userSelect: 'none',
    },
    reelWindow: {
      overflow: 'hidden',
    },
    letters: {
      color: theme.foreground,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      includeFontPadding: false,
    },
    digit: {
      textAlign: 'center',
    },
    spokenText: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      color: theme.transparent,
    },
  })

  return looks
}

// Digits stand from left to right in every language. A phone reads that from the
// style, and the web from `dir`.
function pickPhoneDirection(): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction: 'ltr' }
}

function pickFontSize(size: NumberTickerSize, theme: Theme): number {
  switch (size) {
    case 'sm':
      return theme.bodySize

    case 'md':
      return theme.pageTitleSize

    case 'lg':
      return theme.pageTitleSize * 1.6
  }
}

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

// Places count from the end, so the ones stay the ones when the number grows.
export function splitIntoPieces(text: string): NumberPiece[] {
  const characters = Array.from(text)

  return characters.map(function describePiece(character, position) {
    return {
      place: characters.length - position,
      character,
      isDigit: '0123456789'.includes(character),
    }
  })
}

export function writeWithCommas(value: number): string {
  if (value < 0) {
    return `-${writeWithCommas(-value)}`
  }

  const [wholePart = '', decimals] = String(value).split('.')
  const wholeDigits = Array.from(wholePart)

  const groupedDigits = wholeDigits.map(function addComma(digit, position) {
    const digitsLeft = wholeDigits.length - position

    if (position > 0 && digitsLeft % 3 == 0) {
      return `,${digit}`
    }

    return digit
  })

  const wholeText = groupedDigits.join('')

  if (decimals == null) {
    return wholeText
  }

  return `${wholeText}.${decimals}`
}

prepareLooks(describeLooks)

import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
} from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { keepProgressInRange } from './live-pill-size'
import { MovingNumber, type NumberEffect } from './moving-number'
import { AnimatedText } from './text'
import { type ColorToken, readThemeColor, type Theme } from './theme'
import { useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

interface ChangingWordsProps {
  words: string
  textStyle: StyleProp<TextStyle>
  numberEffect: NumberEffect
  onWidthChange: (width: number) => void
}

interface ProgressRingProps {
  progress: number
  color: ColorToken | string | undefined
  label: string
}

// New words wait until the old ones are gone, so the pill never shows both.
export function ChangingWords({
  words,
  textStyle,
  numberEffect,
  onWidthChange,
}: ChangingWordsProps) {
  const isMotionReduced = useReducedMotion()
  const [shownWords, setShownWords] = useState(words)
  const [presence] = useState(function createPresence() {
    return new Animated.Value(1)
  })

  useEffect(
    function changeWords() {
      const isUpToDate = shownWords == words

      const fading = Animated.timing(presence, {
        toValue: Number(isUpToDate),
        duration: pickMotionMilliseconds(isMotionReduced, WORDS_MILLISECONDS),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      })

      fading.start(function showNextWords({ finished }) {
        if (finished) {
          setShownWords(words)
        }
      })

      return function stopFading() {
        fading.stop()
      }
    },
    [shownWords, words, isMotionReduced, presence],
  )

  function rememberWidth(event: LayoutChangeEvent) {
    onWidthChange(event.nativeEvent.layout.width)
  }

  if (numberEffect != 'none') {
    return (
      <MovingNumber
        effect={numberEffect}
        frameStyle={looks.words}
        numberOfLines={1}
        onLayout={rememberWidth}
        style={[looks.words, textStyle]}
      >
        {words}
      </MovingNumber>
    )
  }

  const lift = presence.interpolate({
    inputRange: [0, 1],
    outputRange: [WORDS_LIFT, 0],
  })

  return (
    <AnimatedText
      numberOfLines={1}
      onLayout={rememberWidth}
      style={[
        looks.words,
        textStyle,
        { opacity: presence, transform: [{ translateY: lift }] },
      ]}
    >
      {shownWords}
    </AnimatedText>
  )
}

export function ProgressRing({ progress, color, label }: ProgressRingProps) {
  const theme = useTheme()
  const isMotionReduced = useReducedMotion()
  const shownProgress = keepProgressInRange(progress)
  const [filledShare, setFilledShare] = useState(shownProgress)
  const [filling] = useState(function createFilling() {
    return new Animated.Value(shownProgress)
  })

  useEffect(
    function fillRing() {
      const listener = filling.addListener(function drawArc({ value }) {
        setFilledShare(value)
      })

      const fill = Animated.timing(filling, {
        toValue: shownProgress,
        duration: pickMotionMilliseconds(isMotionReduced, RING_MILLISECONDS),
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      })

      fill.start()

      return function stopFilling() {
        fill.stop()
        filling.removeListener(listener)
      }
    },
    [shownProgress, isMotionReduced, filling],
  )

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="progressbar"
      accessible={true}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={Math.round(shownProgress * 100)}
      style={looks.ring}
    >
      <Svg
        fill="none"
        height={RING_SIDE}
        viewBox={`0 0 ${RING_SIDE} ${RING_SIDE}`}
        width={RING_SIDE}
      >
        <Circle
          cx={RING_CENTER}
          cy={RING_CENTER}
          r={RING_RADIUS}
          stroke={theme.viewerControlPressed}
          strokeWidth={RING_STROKE}
        />
        <Circle
          cx={RING_CENTER}
          cy={RING_CENTER}
          r={RING_RADIUS}
          stroke={pickRingColor(color, theme)}
          strokeDasharray={RING_LENGTH}
          strokeDashoffset={RING_LENGTH * (1 - filledShare)}
          strokeLinecap="round"
          strokeWidth={RING_STROKE}
        />
      </Svg>
    </View>
  )
}

function pickRingColor(
  color: ColorToken | string | undefined,
  theme: Theme,
): string {
  if (color == null) {
    return theme.viewerInk
  }

  return readThemeColor(color, theme)
}

const WORDS_LIFT = 5
const WORDS_MILLISECONDS = 130

const RING_SIDE = 20
const RING_STROKE = 3
const RING_CENTER = RING_SIDE / 2
const RING_RADIUS = RING_CENTER - RING_STROKE / 2
const RING_LENGTH = 2 * Math.PI * RING_RADIUS
const RING_MILLISECONDS = 700

const looks = StyleSheet.create({
  words: {
    alignSelf: 'flex-start',
  },
  // SVG starts a line at the right. This turn starts the ring at the top.
  ring: {
    width: RING_SIDE,
    height: RING_SIDE,
    transform: [{ rotate: '-90deg' }],
  },
})

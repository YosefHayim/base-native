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
import {
  type ColorToken,
  type Design,
  readDesignColor,
} from '../../design/design/design'
import { useDesign } from '../../design/design-provider'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import {
  MovingNumber,
  type NumberEffect,
  useNumberEffect,
} from '../../motion/moving-number/moving-number'
import { AnimatedText } from '../../words-and-labels/text/text'
import { keepProgressInRange } from './size'

interface ChangingWordsProps {
  words: string
  textStyle: StyleProp<TextStyle>
  numberEffect: NumberEffect | undefined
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
  numberEffect: passedNumberEffect,
  onWidthChange,
}: ChangingWordsProps) {
  const numberEffect = useNumberEffect(passedNumberEffect)
  const timeScale = useTimeScale()
  const [shownWords, setShownWords] = useState(words)
  const presence = useAnimatedValue(1)

  useEffect(
    function changeWords() {
      const isUpToDate = shownWords == words

      const fading = Animated.timing(presence, {
        toValue: Number(isUpToDate),
        duration: WORDS_MILLISECONDS * timeScale,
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
    [shownWords, words, presence, timeScale],
  )

  function rememberWidth(event: LayoutChangeEvent) {
    onWidthChange(event.nativeEvent.layout.width)
  }

  if (numberEffect != 'none') {
    return (
      <MovingNumber
        effect={numberEffect}
        frameStyle={styles.words}
        numberOfLines={1}
        onLayout={rememberWidth}
        style={[styles.words, textStyle]}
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
        styles.words,
        textStyle,
        { opacity: presence, transform: [{ translateY: lift }] },
      ]}
    >
      {shownWords}
    </AnimatedText>
  )
}

export function ProgressRing({ progress, color, label }: ProgressRingProps) {
  const design = useDesign()
  const timeScale = useTimeScale()
  const shownProgress = keepProgressInRange(progress)
  const [filledShare, setFilledShare] = useState(shownProgress)
  const filling = useAnimatedValue(shownProgress)

  useEffect(
    function fillRing() {
      const listener = filling.addListener(function drawArc({ value }) {
        setFilledShare(value)
      })

      const fill = Animated.timing(filling, {
        toValue: shownProgress,
        duration: RING_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      })

      fill.start()

      return function stopFilling() {
        fill.stop()
        filling.removeListener(listener)
      }
    },
    [shownProgress, filling, timeScale],
  )

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="progressbar"
      accessible={true}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={Math.round(shownProgress * 100)}
      style={styles.ring}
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
          stroke={design.viewerControlPressed}
          strokeWidth={RING_STROKE}
        />
        <Circle
          cx={RING_CENTER}
          cy={RING_CENTER}
          r={RING_RADIUS}
          stroke={pickRingColor(color, design)}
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
  design: Design,
): string {
  if (color == null) {
    return design.viewerInk
  }

  return readDesignColor(color, design)
}

const WORDS_LIFT = 5
const WORDS_MILLISECONDS = 130

const RING_SIDE = 20
const RING_STROKE = 3
const RING_CENTER = RING_SIDE / 2
const RING_RADIUS = RING_CENTER - RING_STROKE / 2
const RING_LENGTH = 2 * Math.PI * RING_RADIUS
const RING_MILLISECONDS = 700

const styles = StyleSheet.create({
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

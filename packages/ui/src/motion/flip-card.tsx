import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'

export type FlipDirection = 'horizontal' | 'vertical'

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

interface FlipCardProps {
  front: ReactNode
  back: ReactNode
  flipped?: boolean
  defaultFlipped?: boolean
  onFlippedChange?: (isFlipped: boolean) => void
  direction?: FlipDirection
  pressable?: boolean
  turnLabel?: string
  turnBackLabel?: string
  style?: StyleProp<ViewStyle>
}

interface CardSideProps {
  children: ReactNode
  isHidden: boolean
}

interface SideTurn {
  turn: Animated.Value
  direction: FlipDirection
}

interface PressLabels {
  isFlipped: boolean
  turnLabel: string
  turnBackLabel: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    flipCard: FlipCardWords
  }
}

interface FlipCardWords {
  showBack: string
  showFront: string
}

const englishWords = {
  // Only heard, with a screen reader.
  showBack: 'Show the back',
  showFront: 'Show the front',
}

export function FlipCard({
  front,
  back,
  flipped,
  defaultFlipped = false,
  onFlippedChange,
  direction = 'horizontal',
  pressable: isPressable = true,
  turnLabel,
  turnBackLabel,
  style,
}: FlipCardProps) {
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const words = useWords('flipCard', englishWords, {
    showBack: turnLabel,
    showFront: turnBackLabel,
  })
  const [isTurnedByPress, setIsTurnedByPress] = useState(defaultFlipped)
  const isFlipped = flipped ?? isTurnedByPress
  const [turn] = useState(function createTurn() {
    return new Animated.Value(Number(isFlipped))
  })

  useEffect(
    function turnCard() {
      const turning = Animated.timing(turn, {
        toValue: Number(isFlipped),
        duration: TURN_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      turning.start()
    },
    [isFlipped, turn, timeScale],
  )

  function handlePress() {
    const isNowFlipped = isFlipped == false

    setIsTurnedByPress(isNowFlipped)

    if (onFlippedChange != null) {
      onFlippedChange(isNowFlipped)
    }
  }

  return (
    <View style={[looks.frame, style]}>
      <View accessibilityLiveRegion="polite" style={looks.sides}>
        <Animated.View
          pointerEvents="box-none"
          style={[looks.sidePlace, describeFrontTurn({ turn, direction })]}
        >
          <CardSide isHidden={isFlipped}>{front}</CardSide>
        </Animated.View>

        <Animated.View
          pointerEvents="box-none"
          style={[looks.sidePlace, describeBackTurn({ turn, direction })]}
        >
          <CardSide isHidden={isFlipped == false}>{back}</CardSide>
        </Animated.View>
      </View>

      {isPressable && (
        <Pressable
          accessibilityLabel={pickPressLabel({
            isFlipped,
            turnLabel: words.showBack,
            turnBackLabel: words.showFront,
          })}
          accessibilityRole="button"
          onPress={handlePress}
          style={looks.pressArea}
        />
      )}
    </View>
  )
}

function CardSide({ children, isHidden }: CardSideProps) {
  const looks = useLooks(describeLooks)

  return (
    <View
      aria-hidden={isHidden}
      inert={isHidden}
      pointerEvents={pickPointerEvents(isHidden)}
      style={looks.side}
    >
      {children}
    </View>
  )
}

const TURN_MILLISECONDS = 480
const EYE_DISTANCE = 1100

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    sides: {
      flexDirection: 'row',
      flexGrow: 1,
    },
    // The back lies on the front, so the card is as high as its higher side.
    sidePlace: {
      width: '100%',
      flexShrink: 0,
      marginEnd: '-100%',
    },
    side: {
      flexGrow: 1,
      minHeight: 160,
      justifyContent: 'center',
      padding: design.dialogPadding,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    pressArea: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
  })

  return looks
}

// Each side goes out of sight at the moment the card stands on its edge.
function describeFrontTurn({ turn, direction }: SideTurn) {
  const opacity = turn.interpolate({
    inputRange: [0, 0.5, 0.5001, 1],
    outputRange: [1, 1, 0, 0],
  })

  const degrees = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  })

  return { opacity, transform: describeRotation(direction, degrees) }
}

function describeBackTurn({ turn, direction }: SideTurn) {
  const opacity = turn.interpolate({
    inputRange: [0, 0.5, 0.5001, 1],
    outputRange: [0, 0, 1, 1],
  })

  const degrees = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ['-180deg', '0deg'],
  })

  return { opacity, transform: describeRotation(direction, degrees) }
}

function describeRotation(
  direction: FlipDirection,
  degrees: Animated.AnimatedInterpolation<string>,
) {
  switch (direction) {
    case 'horizontal':
      return [{ perspective: EYE_DISTANCE }, { rotateY: degrees }]

    case 'vertical':
      return [{ perspective: EYE_DISTANCE }, { rotateX: degrees }]
  }
}

function pickPointerEvents(isHidden: boolean): 'none' | 'auto' {
  if (isHidden) {
    return 'none'
  }

  return 'auto'
}

function pickPressLabel({
  isFlipped,
  turnLabel,
  turnBackLabel,
}: PressLabels): string {
  if (isFlipped) {
    return turnBackLabel
  }

  return turnLabel
}

prepareLooks(describeLooks)

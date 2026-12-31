// How a flip card works. How it looks is in flip-card.tsx.
import { createContext, type ReactNode, useContext, useEffect } from 'react'
import {
  Animated,
  Easing,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../../design/language'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useOwnValue } from '../../hooks/use-own-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import { englishWords, type FlipCardWords } from './words'

export type FlipDirection = 'horizontal' | 'vertical'

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

export interface FlipCardProps {
  front: ReactNode
  back: ReactNode
  flipped?: boolean
  defaultFlipped?: boolean
  onFlippedChange?: (isFlipped: boolean) => void
  direction?: FlipDirection
  pressable?: boolean
  words?: SomeWords<FlipCardWords>
  style?: StyleProp<ViewStyle>
}

interface FlipCardRootProps extends FlipCardProps {
  frameStyle: StyleProp<ViewStyle>
  turnMilliseconds: number
  children: ReactNode
}

interface FlipCardSidesProps {
  sideStyle: StyleProp<ViewStyle>
  // How far away the eye is: the smaller, the deeper the turn looks.
  eyeDistance: number
}

interface CardSideProps {
  children: ReactNode
  isHidden: boolean
  style: StyleProp<ViewStyle>
}

interface SideTurn {
  turn: Animated.Value
  direction: FlipDirection
  eyeDistance: number
}

interface FlipCardState {
  front: ReactNode
  back: ReactNode
  isFlipped: boolean
  isPressable: boolean
  turn: Animated.Value | null
  direction: FlipDirection
  pressLabel: string
  flip: () => void
}

const SharedFlipCard = createContext<FlipCardState>({
  front: null,
  back: null,
  isFlipped: false,
  isPressable: false,
  turn: null,
  direction: 'horizontal',
  pressLabel: '',
  flip: function flipNothing() {},
})

export function FlipCardRoot({
  front,
  back,
  flipped,
  defaultFlipped = false,
  onFlippedChange,
  direction = 'horizontal',
  pressable: isPressable = true,
  words: passedWords,
  style,
  frameStyle,
  turnMilliseconds,
  children,
}: FlipCardRootProps) {
  const timeScale = useTimeScale()
  const words = useWords('flipCard', englishWords, passedWords)
  const [isFlipped, changeFlipped] = useOwnValue(
    flipped,
    defaultFlipped,
    onFlippedChange,
  )
  const turn = useAnimatedValue(Number(isFlipped))

  useEffect(
    function turnCard() {
      const turning = Animated.timing(turn, {
        toValue: Number(isFlipped),
        duration: turnMilliseconds * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      turning.start()
    },
    [isFlipped, turn, turnMilliseconds, timeScale],
  )

  function flip() {
    changeFlipped(isFlipped == false)
  }

  function pickPressLabel() {
    if (isFlipped) {
      return words.showFront
    }

    return words.showBack
  }

  const card = {
    front,
    back,
    isFlipped,
    isPressable,
    turn,
    direction,
    pressLabel: pickPressLabel(),
    flip,
  }

  return (
    <View style={[frameStyle, style]}>
      <SharedFlipCard.Provider value={card}>{children}</SharedFlipCard.Provider>
    </View>
  )
}

export function FlipCardSides({ sideStyle, eyeDistance }: FlipCardSidesProps) {
  const { front, back, isFlipped, turn, direction } = useContext(SharedFlipCard)

  if (turn == null) {
    return null
  }

  const sideTurn = { turn, direction, eyeDistance }

  return (
    <View accessibilityLiveRegion="polite" style={styles.sides}>
      <Animated.View
        pointerEvents="box-none"
        style={[styles.sidePlace, describeFrontTurn(sideTurn)]}
      >
        <CardSide isHidden={isFlipped} style={sideStyle}>
          {front}
        </CardSide>
      </Animated.View>

      <Animated.View
        pointerEvents="box-none"
        style={[styles.sidePlace, describeBackTurn(sideTurn)]}
      >
        <CardSide isHidden={isFlipped == false} style={sideStyle}>
          {back}
        </CardSide>
      </Animated.View>
    </View>
  )
}

export function FlipCardPressArea({ style }: { style: StyleProp<ViewStyle> }) {
  const { isPressable, pressLabel, flip } = useContext(SharedFlipCard)

  if (isPressable == false) {
    return null
  }

  return (
    <Pressable
      accessibilityLabel={pressLabel}
      accessibilityRole="button"
      onPress={flip}
      style={style}
    />
  )
}

function CardSide({ children, isHidden, style }: CardSideProps) {
  return (
    <View
      aria-hidden={isHidden}
      inert={isHidden}
      pointerEvents={pickPointerEvents(isHidden)}
      style={style}
    >
      {children}
    </View>
  )
}

// Each side goes out of sight at the moment the card stands on its edge.
function describeFrontTurn(sideTurn: SideTurn) {
  const { turn } = sideTurn
  const opacity = turn.interpolate({
    inputRange: [0, 0.5, 0.5001, 1],
    outputRange: [1, 1, 0, 0],
  })

  const degrees = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  })

  return { opacity, transform: describeRotation(sideTurn, degrees) }
}

function describeBackTurn(sideTurn: SideTurn) {
  const { turn } = sideTurn
  const opacity = turn.interpolate({
    inputRange: [0, 0.5, 0.5001, 1],
    outputRange: [0, 0, 1, 1],
  })

  const degrees = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ['-180deg', '0deg'],
  })

  return { opacity, transform: describeRotation(sideTurn, degrees) }
}

function describeRotation(
  { direction, eyeDistance }: SideTurn,
  degrees: Animated.AnimatedInterpolation<string>,
) {
  switch (direction) {
    case 'horizontal':
      return [{ perspective: eyeDistance }, { rotateY: degrees }]

    case 'vertical':
      return [{ perspective: eyeDistance }, { rotateX: degrees }]
  }
}

function pickPointerEvents(isHidden: boolean): 'none' | 'auto' {
  if (isHidden) {
    return 'none'
  }

  return 'auto'
}

const styles = StyleSheet.create({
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
})

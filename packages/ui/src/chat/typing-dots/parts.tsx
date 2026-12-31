// How typing dots work. How they look is in typing-dots.tsx.
import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../../design/language'
import { Announcement } from '../../device/announcement'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import type { DrawnPerson } from '../../people/people-description'
import { Fold } from '../swipe-reply/fold'
import {
  describeWriters,
  englishTypingDotsWords,
  listDotMoments,
  type TypingDotsWords,
} from './words'

export type TypingDotsLayout = 'bubble' | 'line'

export interface TypingPerson {
  name: string
  photo?: string
  // How their drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
}

export interface TypingDotsProps {
  people: readonly TypingPerson[]
  layout?: TypingDotsLayout
  avatars?: boolean
  words?: SomeWords<TypingDotsWords>
  style?: StyleProp<ViewStyle>
}

interface TypingDotsBoxProps {
  people: readonly TypingPerson[]
  words: SomeWords<TypingDotsWords> | undefined
  style: StyleProp<ViewStyle>
  rowStyle: StyleProp<ViewStyle>
  children: (writing: WritingPeople) => ReactNode
}

interface WritingPeople {
  isWriting: boolean
  drawnPeople: readonly TypingPerson[]
  // Such as "Noa is writing".
  sentence: string
}

interface MovingDotsProps {
  isMoving: boolean
  style: StyleProp<ViewStyle>
  dotStyle: StyleProp<ViewStyle>
  // How high a dot jumps.
  rise: number
}

const DOT_NUMBERS = [0, 1, 2]
const ROUND_MILLISECONDS = 3600
const QUIET_DOT_OPACITY = 0.45

// Folds open while somebody writes, and says who it is.
export function TypingDotsBox({
  people,
  words: passedWords,
  style,
  rowStyle,
  children,
}: TypingDotsBoxProps) {
  const words = useWords('typingDots', englishTypingDotsWords, passedWords)
  const isWriting = people.length > 0

  // The last ones stay drawn while the row folds away.
  const [drawnPeople, setDrawnPeople] = useState(people)

  if (isWriting && people != drawnPeople) {
    setDrawnPeople(people)
  }

  function writeSentence(writers: readonly TypingPerson[]): string {
    const names = writers.map(readName)

    return describeWriters(names, words)
  }

  const spokenWords = writeSentence(people)
  const drawnWords = writeSentence(drawnPeople)

  return (
    <View style={style}>
      <Announcement words={spokenWords} />

      <Fold open={isWriting}>
        <View
          accessibilityLabel={drawnWords}
          accessible={true}
          role="img"
          style={rowStyle}
        >
          {children({ isWriting, drawnPeople, sentence: drawnWords })}
        </View>
      </Fold>
    </View>
  )
}

// Three dots that jump one after the other.
export function MovingDots({
  isMoving,
  style,
  dotStyle,
  rise,
}: MovingDotsProps) {
  const isMotionReduced = useReducedMotion()
  const round = useAnimatedValue(0)

  useEffect(
    function keepWriting() {
      if (isMotionReduced || isMoving == false) {
        return undefined
      }

      const rounds = Animated.loop(
        Animated.timing(round, {
          toValue: 1,
          duration: ROUND_MILLISECONDS,
          easing: Easing.linear,
          useNativeDriver: canUseNativeDriver(),
        }),
      )

      rounds.start()

      return function stopWriting() {
        rounds.stop()
        round.setValue(0)
      }
    },
    [isMotionReduced, isMoving, round],
  )

  return (
    <View style={style}>
      {DOT_NUMBERS.map(function showDot(dotNumber) {
        return (
          <Animated.View
            key={dotNumber}
            style={[
              dotStyle,
              isMotionReduced == false && describeDot(round, dotNumber, rise),
            ]}
          />
        )
      })}
    </View>
  )
}

function describeDot(round: Animated.Value, dotNumber: number, rise: number) {
  const moments = listDotMoments(dotNumber)
  const inputRange = moments.map(function readShare(moment) {
    return moment.share
  })

  const opacity = round.interpolate({
    inputRange,
    outputRange: moments.map(function readOpacity(moment) {
      return QUIET_DOT_OPACITY + moment.lift * (1 - QUIET_DOT_OPACITY)
    }),
    easing: Easing.inOut(Easing.quad),
  })
  const translateY = round.interpolate({
    inputRange,
    outputRange: moments.map(function readHeight(moment) {
      return moment.lift * -rise
    }),
    easing: Easing.inOut(Easing.quad),
  })

  return { opacity, transform: [{ translateY }] }
}

function readName(person: TypingPerson): string {
  return person.name
}

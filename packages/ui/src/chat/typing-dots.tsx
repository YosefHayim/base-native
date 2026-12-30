import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Avatar, AvatarGroup, AvatarImage } from '../people/avatar'
import type { DrawnPerson } from '../people/people-description'
import { Text } from '../words-and-labels/text'
import { Fold } from './swipe-reply-fold'
import {
  describeWriters,
  englishTypingDotsWords,
  listDotMoments,
  type TypingDotsWords,
} from './typing-dots-words'

export type TypingDotsLayout = 'bubble' | 'line'

export interface TypingPerson {
  name: string
  photo?: string
  // How their drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
}

interface TypingDotsProps {
  people: readonly TypingPerson[]
  layout?: TypingDotsLayout
  avatars?: boolean
  words?: SomeWords<TypingDotsWords>
  style?: StyleProp<ViewStyle>
}

export function TypingDots({
  people,
  layout = 'bubble',
  avatars: hasAvatars = true,
  words: passedWords,
  style,
}: TypingDotsProps) {
  const styles = useStyles(createStyles)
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
    <View style={[styles.outside, style]}>
      <Announcement words={spokenWords} />

      <Fold open={isWriting}>
        <View
          accessibilityLabel={drawnWords}
          accessible={true}
          role="img"
          style={styles.row}
        >
          {hasAvatars && <Writers people={drawnPeople} />}

          {layout == 'bubble' && (
            <View style={styles.bubble}>
              <Dots isMoving={isWriting} />
            </View>
          )}

          {layout == 'line' && (
            <>
              <Text numberOfLines={1} style={styles.words}>
                {drawnWords}
              </Text>
              <Dots isMoving={isWriting} />
            </>
          )}
        </View>
      </Fold>
    </View>
  )
}

interface WritersProps {
  people: readonly TypingPerson[]
}

function Writers({ people }: WritersProps) {
  const styles = useStyles(createStyles)
  const shownPeople = people.slice(0, MOST_AVATARS)

  return (
    <AvatarGroup style={styles.writers}>
      {shownPeople.map(function showWriter(person) {
        return (
          <Avatar
            blinks={false}
            entrance="pop"
            key={person.name}
            name={person.name}
            person={person.person}
            size="sm"
          >
            {person.photo != null && <AvatarImage src={person.photo} />}
          </Avatar>
        )
      })}
    </AvatarGroup>
  )
}

interface DotsProps {
  isMoving: boolean
}

function Dots({ isMoving }: DotsProps) {
  const styles = useStyles(createStyles)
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
    <View style={styles.dots}>
      {DOT_NUMBERS.map(function showDot(dotNumber) {
        return (
          <Animated.View
            key={dotNumber}
            style={[
              styles.dot,
              isMotionReduced == false && describeDot(round, dotNumber),
            ]}
          />
        )
      })}
    </View>
  )
}

const DOT_NUMBERS = [0, 1, 2]
const DOT_SIZE = 7
const DOT_RISE = 5
const MOST_AVATARS = 3
const ROUND_MILLISECONDS = 3600
const QUIET_DOT_OPACITY = 0.45

function describeDot(round: Animated.Value, dotNumber: number) {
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
      return moment.lift * -DOT_RISE
    }),
    easing: Easing.inOut(Easing.quad),
  })

  return { opacity, transform: [{ translateY }] }
}

function readName(person: TypingPerson): string {
  return person.name
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignSelf: 'stretch',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    writers: {
      flexShrink: 0,
    },
    bubble: {
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.fieldPaddingHorizontal + 2,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    words: {
      flexShrink: 1,
      minWidth: 0,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
    dots: {
      flexShrink: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingVertical: 4,
    },
    dot: {
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2,
      backgroundColor: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)

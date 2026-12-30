import { useCallback, useEffect, useState } from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Text } from '../words-and-labels/text'
import { CardHole } from './punch-card-hole'
import {
  countPunchesLeft,
  keepHoleCount,
  keepPunches,
  listNewHoles,
  type PunchHole,
  pickColumns,
  punchNext,
} from './punch-card-rules'

export type { PunchHole } from './punch-card-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    punchCard: PunchCardWords
  }
}

export interface PunchCardWords {
  punchesLeft: (count: number) => string
  cardFull: string
  punchesOf: (count: number, total: number) => string
  howToPunch: string
}

const englishWords = {
  punchesLeft(count: number) {
    return `${count} to go`
  },
  cardFull: 'Card full',
  // Only heard, with a screen reader.
  punchesOf(count: number, total: number) {
    return `${count} of ${total} punched`
  },
  howToPunch: 'Punches the next hole',
}

interface PunchCardProps {
  title: string
  reward: string
  total?: number
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  hole?: PunchHole
  disabled?: boolean
  words?: Partial<PunchCardWords>
  style?: StyleProp<ViewStyle>
}

interface FallingDot {
  hole: number
  // How many dots of the same moment fall before it.
  fallsAfter: number
}

interface SeenPunches {
  punches: number
  dots: readonly FallingDot[]
  // Said to a screen reader.
  news: string
}

export function PunchCard({
  title,
  reward,
  total: wantedTotal = 10,
  value,
  defaultValue = 0,
  onValueChange,
  hole: holeShape = 'circle',
  disabled = false,
  words: passedWords,
  style,
}: PunchCardProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const isMotionReduced = useReducedMotion()
  const words = useWords('punchCard', englishWords, passedWords)
  const [currentValue, changeValue] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )

  const total = keepHoleCount(wantedTotal)
  const punches = keepPunches(currentValue, total)
  const left = countPunchesLeft(punches, total)
  const isFull = left == 0
  const [seen, setSeen] = useState<SeenPunches>({ punches, dots: [], news: '' })

  // A card that the app holds is only punched when the app hears about it.
  const isPunchable = value == null || onValueChange != null
  const canPunch = isPunchable && disabled == false && isFull == false

  const press = useAnimatedValue(0)
  const jolt = useAnimatedValue(0)

  const leftWords = describeLeft()
  const spokenCount = `${words.punchesOf(punches, total)}, ${leftWords}`

  // The app may punch it too, for instance after a scan at the till.
  if (seen.punches != punches) {
    const newHoles = listNewHoles(seen.punches, punches)
    const newDots = newHoles.map(function dropDot(hole, fallsAfter) {
      return { hole, fallsAfter }
    })

    if (isMotionReduced || newDots.length == 0) {
      setSeen({ punches, dots: [], news: spokenCount })
    } else {
      setSeen({
        punches,
        dots: [...seen.dots, ...newDots],
        news: spokenCount,
      })
    }
  }

  const lastNewHole = seen.dots.at(-1)?.hole

  useEffect(
    function feelThePunch() {
      if (lastNewHole == null) {
        return
      }

      jolt.setValue(1)

      const settling = Animated.spring(jolt, {
        toValue: 0,
        stiffness: 420,
        damping: 11,
        mass: 0.7,
        useNativeDriver: canUseNativeDriver(),
      })

      settling.start()

      return function stopSettling() {
        settling.stop()
      }
    },
    [jolt, lastNewHole],
  )

  function movePunch(toValue: number, milliseconds: number) {
    if (isMotionReduced) {
      return
    }

    Animated.timing(press, {
      toValue,
      duration: milliseconds,
      useNativeDriver: canUseNativeDriver(),
    }).start()
  }

  function lowerPunch() {
    movePunch(1, 110)
  }

  function raisePunch() {
    movePunch(0, 180)
  }

  const forgetDot = useCallback(function forgetDot(hole: number) {
    setSeen(function dropOne(current) {
      const dots = current.dots.filter(function isOther(dot) {
        return dot.hole != hole
      })

      return { ...current, dots }
    })
  }, [])

  function punch() {
    if (canPunch == false) {
      return
    }

    const nextPunches = punchNext(punches, total)

    if (nextPunches == total) {
      vibrate('success')
    } else {
      vibrate('tick')
    }

    changeValue(nextPunches)
  }

  function describeLeft() {
    if (isFull) {
      return words.cardFull
    }

    return words.punchesLeft(left)
  }

  const columns = pickColumns(total)
  const rows = listRows(total, columns)

  const cardMovement = {
    transform: [
      {
        translateY: Animated.add(
          jolt.interpolate({ inputRange: [0, 1], outputRange: [0, 5] }),
          press.interpolate({ inputRange: [0, 1], outputRange: [0, 2] }),
        ),
      },
      {
        rotate: jolt.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '-0.9deg'],
        }),
      },
    ],
  }

  function drawHole(hole: number) {
    const fallingDot = seen.dots.find(function isFromHole(dot) {
      return dot.hole == hole
    })
    let holePress: Animated.Value | null = null

    if (hole == punches && canPunch) {
      holePress = press
    }

    return (
      <CardHole
        fallsAfter={fallingDot?.fallsAfter}
        hole={hole}
        isPunched={hole < punches}
        isReward={hole == total - 1}
        key={hole}
        onFallEnd={forgetDot}
        press={holePress}
        shape={holeShape}
      />
    )
  }

  const buttonParts = {
    accessibilityHint: words.howToPunch,
    accessibilityRole: 'button',
    onPress: punch,
    onPressIn: lowerPunch,
    onPressOut: raisePunch,
  } as const

  return (
    <View style={[styles.frame, style]}>
      <Animated.View style={cardMovement}>
        <Pressable
          accessibilityLabel={`${title}, ${reward}, ${spokenCount}`}
          accessibilityRole="image"
          accessible
          aria-disabled={canPunch == false}
          disabled={isPunchable == false || disabled}
          style={[
            styles.card,
            canPunch && styles.punchable,
            disabled && styles.disabled,
          ]}
          {...(isPunchable && buttonParts)}
        >
          <Text numberOfLines={2} style={styles.title}>
            {title}
          </Text>

          <View style={styles.rows}>
            {rows.map(function drawRow(holes) {
              const emptyPlaces = columns - holes.length

              return (
                <View key={holes[0]} style={styles.row}>
                  {holes.map(drawHole)}
                  {listNewHoles(0, emptyPlaces).map(function leaveRoom(place) {
                    return <View key={`empty ${place}`} style={styles.empty} />
                  })}
                </View>
              )
            })}
          </View>

          <View style={styles.foot}>
            <Text style={styles.left}>{leftWords}</Text>
            <Text style={styles.reward}>{reward}</Text>
          </View>
        </Pressable>
      </Animated.View>

      <Announcement words={seen.news} />
    </View>
  )
}

function listRows(total: number, columns: number): number[][] {
  const rows: number[][] = []

  for (let first = 0; first < total; first += columns) {
    rows.push(listNewHoles(first, Math.min(total, first + columns)))
  }

  return rows
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      maxWidth: 380,
    },
    card: {
      gap: 14,
      padding: 20,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.primary,
      boxShadow: design.panelShadow,
      userSelect: 'none',
    },
    punchable: {
      cursor: 'pointer',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    title: {
      color: design.primaryForeground,
      fontSize: 18,
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 24,
    },
    rows: {
      gap: 6,
      marginHorizontal: -4,
    },
    row: {
      flexDirection: 'row',
      gap: 6,
    },
    empty: {
      flex: 1,
      aspectRatio: 1,
    },
    foot: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      columnGap: 12,
    },
    left: {
      color: design.primaryForeground,
      fontSize: 16,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 22,
    },
    reward: {
      flexShrink: 1,
      color: design.primaryForeground,
      fontSize: 14,
      lineHeight: 20,
      opacity: 0.75,
    },
  })

  return styles
}

prepareStyles(createStyles)

// How a punch card works. How it looks is in punch-card.tsx.
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useVibration } from '../design/design-provider'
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
import { englishWords, type PunchCardWords } from './punch-card-words'

export interface PunchCardProps {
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

interface PunchCardRootProps extends PunchCardProps {
  frameStyle: StyleProp<ViewStyle>
  cardStyle: StyleProp<ViewStyle>
  punchableStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface PunchCardWordingProps {
  style: StyleProp<TextStyle>
}

interface PunchCardHolesProps {
  style: StyleProp<ViewStyle>
  rowStyle: StyleProp<ViewStyle>
  emptyPlaceStyle: StyleProp<ViewStyle>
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

interface SharedCardState {
  title: string
  reward: string
  leftWords: string
  total: number
  punches: number
  dots: readonly FallingDot[]
  canPunch: boolean
  press: Animated.Value
  shape: PunchHole
  forgetDot: (hole: number) => void
}

const SharedPunchCard = createContext<SharedCardState | null>(null)

function usePunchCard() {
  const card = useContext(SharedPunchCard)

  if (card == null) {
    throw new Error('A part of a punch card has to lie inside PunchCardRoot.')
  }

  return card
}

export function PunchCardRoot({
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
  frameStyle,
  cardStyle,
  punchableStyle,
  disabledStyle,
  children,
}: PunchCardRootProps) {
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

  const buttonParts = {
    accessibilityHint: words.howToPunch,
    accessibilityRole: 'button',
    onPress: punch,
    onPressIn: lowerPunch,
    onPressOut: raisePunch,
  } as const

  const card = {
    title,
    reward,
    leftWords,
    total,
    punches,
    dots: seen.dots,
    canPunch,
    press,
    shape: holeShape,
    forgetDot,
  }

  return (
    <View style={[frameStyle, style]}>
      <Animated.View style={cardMovement}>
        <Pressable
          accessibilityLabel={`${title}, ${reward}, ${spokenCount}`}
          accessibilityRole="image"
          accessible
          aria-disabled={canPunch == false}
          disabled={isPunchable == false || disabled}
          style={[
            cardStyle,
            canPunch && punchableStyle,
            disabled && disabledStyle,
          ]}
          {...(isPunchable && buttonParts)}
        >
          <SharedPunchCard value={card}>{children}</SharedPunchCard>
        </Pressable>
      </Animated.View>

      <Announcement words={seen.news} />
    </View>
  )
}

export function PunchCardTitle({ style }: PunchCardWordingProps) {
  const { title } = usePunchCard()

  return (
    <Text numberOfLines={2} style={style}>
      {title}
    </Text>
  )
}

// "3 to go", or that the card is full.
export function PunchCardLeft({ style }: PunchCardWordingProps) {
  const { leftWords } = usePunchCard()

  return <Text style={style}>{leftWords}</Text>
}

export function PunchCardReward({ style }: PunchCardWordingProps) {
  const { reward } = usePunchCard()

  return <Text style={style}>{reward}</Text>
}

export function PunchCardHoles({
  style,
  rowStyle,
  emptyPlaceStyle,
}: PunchCardHolesProps) {
  const card = usePunchCard()
  const columns = pickColumns(card.total)
  const rows = listRows(card.total, columns)

  function drawHole(hole: number) {
    const fallingDot = card.dots.find(function isFromHole(dot) {
      return dot.hole == hole
    })
    let holePress: Animated.Value | null = null

    if (hole == card.punches && card.canPunch) {
      holePress = card.press
    }

    return (
      <CardHole
        fallsAfter={fallingDot?.fallsAfter}
        hole={hole}
        isPunched={hole < card.punches}
        isReward={hole == card.total - 1}
        key={hole}
        onFallEnd={card.forgetDot}
        press={holePress}
        shape={card.shape}
      />
    )
  }

  return (
    <View style={style}>
      {rows.map(function drawRow(holes) {
        const emptyPlaces = columns - holes.length

        return (
          <View key={holes[0]} style={rowStyle}>
            {holes.map(drawHole)}
            {listNewHoles(0, emptyPlaces).map(function leaveRoom(place) {
              return <View key={`empty ${place}`} style={emptyPlaceStyle} />
            })}
          </View>
        )
      })}
    </View>
  )
}

function listRows(total: number, columns: number): number[][] {
  const rows: number[][] = []
  let first = 0

  while (first < total) {
    const holes = listNewHoles(first, Math.min(total, first + columns))

    rows.push(holes)
    first += columns
  }

  return rows
}

import { useEffect, useRef, useState } from 'react'
import {
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { isScreenReaderClick } from '../buttons/confirm-slider'
import { readContrast } from '../design/brand-colors'
import type { Design } from '../design/design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { scrollsUpAndDown } from '../device/web-touches'
import { useMovingPose } from '../hooks/use-moving-pose'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import {
  isSpringStill,
  moveSpring,
  type Spring,
} from '../motion/moving-marker-shape'
import { Text } from '../words-and-labels/text'
import { GroundShadow, Metal, readFace } from './turning-medal-metal'
import {
  type MedalSide,
  pickEngravedSize,
  pickLandingHalfTurns,
  readSide,
  readVisibleSide,
} from './turning-medal-rules'

export type { MedalSide } from './turning-medal-rules'

const englishWords = {
  // Only heard, with a screen reader.
  turn: 'Turn the medal over',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    turningMedal: typeof englishWords
  }
}

interface MedalHand {
  startX: number
  degreesAtStart: number
  degrees: number
  hasMoved: boolean
}

interface EngravingProps {
  icon: IconName
  record: string
  date: string
  side: MedalSide
  size: number
  ink: string
}

interface TurningMedalProps {
  // Stands on the front.
  icon: IconName
  // What the medal is for. A screen reader says it.
  label: string
  // Engraved on the back, the record large and the date below it.
  record: string
  date: string
  // The metal, as a hex color. Without one it is the main color of the design.
  metal?: string
  size?: number
  side?: MedalSide
  defaultSide?: MedalSide
  onSideChange?: (side: MedalSide) => void
  turnLabel?: string
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function TurningMedal({
  icon,
  label,
  record,
  date,
  metal,
  size = 180,
  side,
  defaultSide = 'front',
  onSideChange,
  turnLabel,
  disabled = false,
  style,
}: TurningMedalProps) {
  const words = useWords('turningMedal', englishWords, { turn: turnLabel })
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()

  const [halfTurns, setHalfTurns] = useState(
    Number((side ?? defaultSide) == 'back'),
  )
  const [isHeld, setIsHeld] = useState(false)
  const [spokenWords, setSpokenWords] = useState('')
  const hand = useRef<MedalHand | null>(null)
  const lastTurn = useRef<Spring>({ at: halfTurns * 180, speed: 0 })
  const feltHalfTurns = useRef(halfTurns)

  // The app turned it over.
  if (side != null && isHeld == false && readSide(halfTurns) != side) {
    setHalfTurns(halfTurns + 1)
  }

  const goal = halfTurns * 180

  const turn = useMovingPose<Spring>({
    restingPose: { at: goal, speed: 0 },
    movePose({ pose, seconds }) {
      if (hand.current != null) {
        return followHand(pose, hand.current.degrees, seconds)
      }

      return moveSpring({
        spring: pose,
        goal,
        stiffness: 22,
        damping: 0.62,
        seconds,
      })
    },
    isStill(pose) {
      return isHeld == false && isSpringStill(pose, goal)
    },
  })

  const visibleHalfTurns = Math.round(turn.at / 180)

  useEffect(
    function rememberTurn() {
      lastTurn.current = turn
    },
    [turn],
  )

  // Felt each time the edge passes by.
  useEffect(
    function feelEdge() {
      if (visibleHalfTurns != feltHalfTurns.current) {
        feltHalfTurns.current = visibleHalfTurns
        vibrate('tick')
      }
    },
    [visibleHalfTurns, vibrate],
  )

  function landOn(nextHalfTurns: number) {
    const nextSide = readSide(nextHalfTurns)

    setHalfTurns(nextHalfTurns)

    if (nextSide == readSide(halfTurns)) {
      return
    }

    setSpokenWords(describeSide(nextSide))
    onSideChange?.(nextSide)
  }

  function describeSide(shownSide: MedalSide): string {
    if (shownSide == 'front') {
      return label
    }

    return `${label}, ${record}, ${date}`
  }

  function takeMedal(event: GestureResponderEvent) {
    hand.current = {
      startX: event.nativeEvent.pageX,
      degreesAtStart: lastTurn.current.at,
      degrees: lastTurn.current.at,
      hasMoved: false,
    }
    setIsHeld(true)
  }

  function turnWithHand(event: GestureResponderEvent) {
    if (hand.current == null) {
      return
    }

    const movedAcross = event.nativeEvent.pageX - hand.current.startX

    if (Math.abs(movedAcross) > SMALLEST_MOVE) {
      hand.current.hasMoved = true
    }

    hand.current.degrees =
      hand.current.degreesAtStart + (movedAcross / size) * 180
  }

  function letGo() {
    if (hand.current == null) {
      return
    }

    const { hasMoved, degrees } = hand.current

    hand.current = null
    setIsHeld(false)

    if (hasMoved == false) {
      landOn(halfTurns + 1)
      return
    }

    const { speed } = lastTurn.current
    const landing = pickLandingHalfTurns({ at: degrees, speed })

    landOn(landing)
  }

  function loseTouch() {
    hand.current = null
    setIsHeld(false)
  }

  // Before it turns, a finger that moves down may still scroll the page.
  function maySomebodyElseTakeTouch() {
    return hand.current?.hasMoved != true
  }

  function canTakeTouch() {
    return disabled == false
  }

  function turnOver() {
    if (disabled == false) {
      landOn(halfTurns + 1)
    }
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent
    const isPress = key == 'Enter' || key == ' '

    if (disabled || repeat) {
      return
    }

    if (isPress || key == 'ArrowRight') {
      event.preventDefault()
      landOn(halfTurns + 1)
    }

    if (key == 'ArrowLeft') {
      event.preventDefault()
      landOn(halfTurns - 1)
    }
  }

  function handleWebClick(event: GestureResponderEvent) {
    if (isScreenReaderClick(event.nativeEvent)) {
      turnOver()
    }
  }

  const { widthShare, shift } = readFace(size, turn.at)
  const metalColor = metal ?? design.primary

  return (
    <View style={[looks.outside, disabled && looks.off, style]}>
      <View
        accessibilityHint={words.turn}
        accessibilityLabel={describeSide(readSide(halfTurns))}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        accessible
        onAccessibilityTap={turnOver}
        onKeyDown={handleKeyDown}
        onResponderGrant={takeMedal}
        onResponderMove={turnWithHand}
        onResponderRelease={letGo}
        onResponderTerminate={loseTouch}
        onResponderTerminationRequest={maySomebodyElseTakeTouch}
        onStartShouldSetResponder={canTakeTouch}
        style={[looks.medal, { width: size, height: size }]}
        tabIndex={0}
        {...(Platform.OS == 'web' && { onClick: handleWebClick })}
      >
        <View style={looks.untouchable}>
          <Metal degrees={turn.at} metal={metalColor} size={size} />
        </View>

        <View
          style={[
            looks.face,
            { transform: [{ translateX: shift }, { scaleX: widthShare }] },
          ]}
        >
          <Engraving
            date={date}
            icon={icon}
            ink={pickInk(metal, design)}
            record={record}
            side={readVisibleSide(turn.at)}
            size={size}
          />
        </View>
      </View>

      <GroundShadow size={size} widthShare={widthShare} />

      <Announcement words={spokenWords} />
    </View>
  )
}

function Engraving({ icon, record, date, side, size, ink }: EngravingProps) {
  const looks = useLooks(describeLooks)
  const roomWidth = size * 0.58

  if (side == 'front') {
    const iconSize = size * 0.4

    return (
      <View style={{ width: iconSize, height: iconSize }}>
        <View style={looks.lowerEdge}>
          <Icon
            color={EDGE_LIGHT}
            height={iconSize}
            name={icon}
            width={iconSize}
          />
        </View>
        <View>
          <Icon color={ink} height={iconSize} name={icon} width={iconSize} />
        </View>
      </View>
    )
  }

  const recordSize = pickEngravedSize({
    text: record,
    roomWidth,
    largestSize: size * 0.17,
  })
  const dateSize = pickEngravedSize({
    text: date,
    roomWidth,
    largestSize: size * 0.075,
  })

  return (
    <View style={looks.engraving}>
      <Text
        numberOfLines={1}
        style={[
          looks.record,
          { color: ink, fontSize: recordSize, lineHeight: recordSize * 1.25 },
        ]}
      >
        {record}
      </Text>
      <View style={[looks.line, { width: size * 0.2, backgroundColor: ink }]} />
      <Text
        numberOfLines={1}
        style={[
          looks.date,
          { color: ink, fontSize: dateSize, lineHeight: dateSize * 1.5 },
        ]}
      >
        {date}
      </Text>
    </View>
  )
}

function followHand(pose: Spring, degrees: number, seconds: number): Spring {
  const speedNow = (degrees - pose.at) / Math.max(seconds, SHORTEST_FRAME)

  // Half of the last speed stays, so one uneven frame does not decide the push.
  return { at: degrees, speed: pose.speed * 0.5 + speedNow * 0.5 }
}

function pickInk(metal: string | undefined, design: Design): string {
  if (metal == null) {
    return design.primaryForeground
  }

  if (readContrast(metal, DARK_INK) >= readContrast(metal, LIGHT_INK)) {
    return DARK_INK
  }

  return LIGHT_INK
}

const SMALLEST_MOVE = 5
const SHORTEST_FRAME = 1 / 240
// Only on a metal of the app's own, whose color the design does not know.
const DARK_INK = '#1c1917'
const LIGHT_INK = '#fafaf9'
const EDGE_LIGHT = 'rgba(255, 255, 255, 0.6)'

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      alignItems: 'center',
      alignSelf: 'center',
      gap: 6,
    },
    off: {
      opacity: design.disabledOpacity,
    },
    medal: {
      borderRadius: 999,
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    untouchable: {
      pointerEvents: 'none',
    },
    face: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      pointerEvents: 'none',
    },
    engraving: {
      alignItems: 'center',
    },
    // Light on the lower edge makes the lines look cut into the metal.
    lowerEdge: {
      position: 'absolute',
      top: 1,
      start: 0,
      opacity: 0.6,
    },
    record: {
      textShadowColor: EDGE_LIGHT,
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 0,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    line: {
      height: 1,
      marginVertical: 4,
      opacity: 0.5,
    },
    date: {
      fontWeight: '500',
      textAlign: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)

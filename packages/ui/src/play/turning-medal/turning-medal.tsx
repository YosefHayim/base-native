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
import { isScreenReaderClick } from '../../buttons/confirm-slider/confirm-slider'
import { readContrast } from '../../design/brand-colors'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../../design/design-provider'
import { Announcement } from '../../device/announcement'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useMovingPose } from '../../hooks/use-moving-pose'
import { useSidewaysDrag } from '../../hooks/use-sideways-drag'
import { useWords } from '../../hooks/use-words'
import { Icon, type IconName } from '../../icons/icon/icon'
import {
  isSpringStill,
  moveSpring,
  type Spring,
} from '../../motion/moving-marker-shape'
import { Text } from '../../words-and-labels/text/text'
import { GroundShadow, Metal, readFace } from './metal'
import {
  type MedalSide,
  moveSpin,
  pickEngravedSize,
  pickLandingHalfTurns,
  pickStopHalfTurns,
  readSide,
  readVisibleSide,
  SPIN_BURST,
} from './rules'

export type { MedalSide } from './rules'

const englishWords = {
  // Only heard, with a screen reader.
  turn: 'Turn the medal over',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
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
  // Turns slowly without end, with a band of light that crosses it.
  spins?: boolean
  style?: StyleProp<ViewStyle>
}

interface MedalPose extends Spring {
  // Counts up to the number of metals worn since the start.
  poured: number
  burstsFelt: number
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
  spins = false,
  style,
}: TurningMedalProps) {
  const words = useWords('turningMedal', englishWords, { turn: turnLabel })
  const design = useDesign()
  const styles = useStyles(createStyles)
  const vibrate = useVibration()

  const [halfTurns, setHalfTurns] = useState(
    Number((side ?? defaultSide) == 'back'),
  )
  const [isHeld, setIsHeld] = useState(false)
  const [spokenWords, setSpokenWords] = useState('')
  const [presses, setPresses] = useState(0)
  const metalColor = metal ?? design.primary
  const [coat, setCoat] = useState({
    metal: metalColor,
    under: metalColor,
    count: 0,
  })
  const hand = useRef<MedalHand | null>(null)
  const lastTurn = useRef<Spring>({ at: halfTurns * 180, speed: 0 })
  const feltHalfTurns = useRef(halfTurns)
  const wasSpinning = useRef(spins)

  if (coat.metal != metalColor) {
    setCoat({ metal: metalColor, under: coat.metal, count: coat.count + 1 })
  }

  // The app turned it over.
  if (
    spins == false &&
    side != null &&
    isHeld == false &&
    readSide(halfTurns) != side
  ) {
    setHalfTurns(halfTurns + 1)
  }

  const goal = halfTurns * 180
  // A new metal and a press each give a spinning medal one short burst.
  const bursts = coat.count + presses

  const turn = useMovingPose<MedalPose>({
    restingPose: {
      at: goal,
      speed: 0,
      poured: coat.count,
      burstsFelt: bursts,
    },
    movePose({ pose, seconds }) {
      const poured = Math.min(coat.count, pose.poured + seconds / POUR_SECONDS)
      const next = { poured, burstsFelt: bursts }

      if (hand.current != null) {
        return { ...followHand(pose, hand.current.degrees, seconds), ...next }
      }

      if (spins) {
        let { speed } = pose

        if (bursts != pose.burstsFelt) {
          speed += SPIN_BURST
        }

        const spun = moveSpin({ turn: { at: pose.at, speed }, seconds })

        return { ...spun, ...next }
      }

      const sprung = moveSpring({
        spring: pose,
        goal,
        stiffness: 22,
        damping: 0.62,
        seconds,
      })

      return { ...sprung, ...next }
    },
    isStill(pose) {
      return (
        spins == false &&
        isHeld == false &&
        pose.poured >= coat.count &&
        isSpringStill(pose, goal)
      )
    },
  })

  const visibleHalfTurns = Math.round(turn.at / 180)

  useEffect(
    function rememberTurn() {
      lastTurn.current = turn
    },
    [turn],
  )

  // Felt each time the edge passes by, but not while it turns on its own.
  useEffect(
    function feelEdge() {
      if (visibleHalfTurns != feltHalfTurns.current) {
        feltHalfTurns.current = visibleHalfTurns

        if (spins == false || isHeld) {
          vibrate('tick')
        }
      }
    },
    [visibleHalfTurns, spins, isHeld, vibrate],
  )

  // When the spin stops, the medal comes to rest a little further on.
  useEffect(
    function landWhereTheSpinStops() {
      const hasStopped = wasSpinning.current && spins == false

      wasSpinning.current = spins

      if (hasStopped) {
        const stop = pickStopHalfTurns({
          degrees: lastTurn.current.at,
          side: side ?? defaultSide,
        })

        setHalfTurns(stop)
      }
    },
    [spins, side, defaultSide],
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
      turnOver()
      return
    }

    // A spinning medal keeps the speed of the throw and goes on from there.
    if (spins) {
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

  function canTakeTouch() {
    return disabled == false
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: canTakeTouch,
    onStart: takeMedal,
    onMove: turnWithHand,
    onEnd: letGo,
    onLose: loseTouch,
  })

  function turnOver() {
    if (disabled) {
      return
    }

    if (spins) {
      setPresses(presses + 1)
      return
    }

    landOn(halfTurns + 1)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent
    const isPress = key == 'Enter' || key == ' '

    if (disabled || repeat) {
      return
    }

    if (isPress || key == 'ArrowRight') {
      event.preventDefault()
      turnOver()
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
  const pouredShare = Math.max(0, 1 - (coat.count - turn.poured))

  return (
    <View
      style={[styles.outside, disabled && styles.off, style]}
      {...frameTouches}
    >
      <View
        accessibilityHint={words.turn}
        accessibilityLabel={describeSide(readSide(halfTurns))}
        accessibilityRole="button"
        aria-disabled={disabled}
        accessible
        onAccessibilityTap={turnOver}
        onKeyDown={handleKeyDown}
        style={[styles.medal, { width: size, height: size }]}
        tabIndex={0}
        {...pictureTouches}
        {...(Platform.OS == 'web' && { onClick: handleWebClick })}
      >
        <View style={styles.untouchable}>
          <Metal
            degrees={turn.at}
            hasGlint={spins}
            metal={metalColor}
            pouredShare={pouredShare}
            size={size}
            underMetal={coat.under}
          />
        </View>

        <View
          style={[
            styles.face,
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
  const styles = useStyles(createStyles)
  const roomWidth = size * 0.58

  if (side == 'front') {
    const iconSize = size * 0.4

    return (
      <View style={{ width: iconSize, height: iconSize }}>
        <View style={styles.lowerEdge}>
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
    <View style={styles.engraving}>
      <Text
        numberOfLines={1}
        style={[
          styles.record,
          { color: ink, fontSize: recordSize, lineHeight: recordSize * 1.25 },
        ]}
      >
        {record}
      </Text>
      <View
        style={[styles.line, { width: size * 0.2, backgroundColor: ink }]}
      />
      <Text
        numberOfLines={1}
        style={[
          styles.date,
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
// How long a new metal takes to run over the medal.
const POUR_SECONDS = 0.7
const SHORTEST_FRAME = 1 / 240
// Only on a metal of the app's own, whose color the design does not know.
const DARK_INK = '#1c1917'
const LIGHT_INK = '#fafaf9'
const EDGE_LIGHT = 'rgba(255, 255, 255, 0.6)'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)

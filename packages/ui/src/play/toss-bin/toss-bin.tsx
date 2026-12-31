import { type ReactNode, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { isScreenReaderClick } from '../../buttons/confirm-slider/confirm-slider'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { Announcement } from '../../device/announcement'
import { keepBetween } from '../../device/keep-between'
import { KEEP_FINGER } from '../../device/keep-finger'
import { keepsLeftOnLeft } from '../../device/keeps-left-on-left'
import { canUseNativeDriver } from '../../device/native-driver'
import { neverScrolls } from '../../device/web-touches'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useOwnValue } from '../../hooks/use-own-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import { readFlickSpeed } from '../../sliders/wheel-picker/roll'
import { Text } from '../../words-and-labels/text/text'
import {
  type AirThing,
  AirThingPicture,
  type ThingSize,
  useAirThing,
} from './air'
import { BinBack, BinFront, PaperBall, readBallTurn } from './drawing'
import {
  BALL_SIDE,
  BIN_HEIGHT,
  BIN_WIDTH,
  feelPull,
  feelSideways,
  findBallPlace,
  goesIntoBin,
  isFree,
  isOverBin,
  isPulledOut,
  MOUTH_TOP,
  type Place,
  type Pose,
  readCrumpleInHand,
} from './flight'
import { CELL_GAP, TossBinSlot } from './slot'

export interface TossBinThing {
  id: string
  name: string
  detail?: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    tossBin: TossBinWords
  }
}

interface TossBinWords {
  emptyBin: string
  countInBin: (count: number) => string
  toss: (name: string) => string
  takeBack: (name: string) => string
  tossedNews: (name: string) => string
  backNews: (name: string) => string
}

const englishWords = {
  emptyBin: 'The bin is empty',
  countInBin(count: number) {
    return `${count} in the bin`
  },
  // Only heard, with a screen reader.
  toss(name: string) {
    return `Toss ${name}`
  },
  takeBack(name: string) {
    return `Take ${name} back out`
  },
  tossedNews(name: string) {
    return `${name} is in the bin`
  },
  backNews(name: string) {
    return `${name} is back`
  },
}

interface TossBinProps {
  things: readonly TossBinThing[]
  tossedIds?: readonly string[]
  defaultTossedIds?: readonly string[]
  // The last one lies on top.
  onTossedIdsChange?: (tossedIds: string[]) => void
  renderThing?: (thing: TossBinThing) => ReactNode
  words?: SomeWords<TossBinWords>
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface SlotPlace extends ThingSize {
  middle: Place
}

interface FingerMove extends Place {
  at: number
}

interface Hold {
  startX: number
  startY: number
  thingId: string
  hasMoved: boolean
  hasSlippedFree: boolean
  moves: readonly FingerMove[]
  // Where the finger carried it last. A quick flick is over before the screen
  // is drawn again, so the drawn place can still be missing.
  carried: AirThing | null
}

export function TossBin({
  things,
  tossedIds,
  defaultTossedIds = [],
  onTossedIdsChange,
  renderThing = showPaperNote,
  words: passedWords,
  disabled = false,
  style,
}: TossBinProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const timeScale = useTimeScale()
  const words = useWords('tossBin', englishWords, passedWords)

  const [chosenIds, changeTossedIds] = useOwnValue(
    tossedIds,
    defaultTossedIds,
    onTossedIdsChange,
  )
  const [controlSize, setControlSize] = useState<ThingSize | null>(null)
  const [news, setNews] = useState('')
  const lean = useAnimatedValue(0)
  const slots = useRef(new Map<string, SlotPlace>())
  const hold = useRef<Hold | null>(null)

  const { air, pose, changeAir } = useAirThing(handleLanded)

  const tossedThings = chosenIds.flatMap(function findThing(id) {
    return things.filter(function hasId(thing) {
      return thing.id == id
    })
  })
  const topThing = tossedThings.at(-1)
  const binPlace = readBinPlace(controlSize)
  const mouth = { x: binPlace.x + BIN_WIDTH / 2, y: binPlace.y + MOUTH_TOP }

  // The app tossed, emptied or removed what a hand still holds. Its own list
  // counts, so the hand is empty now.
  if (air != null && air.flight == null && isWhereItWas(air) == false) {
    changeAir(null)
  }

  // Held from the bin it is still tossed, and held from the desk it is not.
  function isWhereItWas(heldThing: AirThing) {
    const isTossed = tossedThings.some(function isHeldThing({ id }) {
      return id == heldThing.id
    })

    return isTossed == heldThing.isBehindFront
  }

  function handleLanded(thing: AirThing) {
    if (thing.flight?.to.crumple == 1) {
      vibrate('success')
      swingBin(Math.sign(mouth.x - thing.flight.from.x))
      return
    }

    vibrate('tick')
  }

  // The bin takes the push of what falls in, and swings until it stands still.
  function swingBin(direction: number) {
    if (timeScale == 0) {
      return
    }

    lean.setValue(direction)

    const swing = Animated.spring(lean, {
      toValue: 0,
      stiffness: 260,
      damping: 7,
      mass: 1,
      useNativeDriver: canUseNativeDriver(),
    })

    swing.start()
  }

  function findBallPose(position: number): Pose {
    const { x, y } = findBallPlace(position)

    return {
      x: binPlace.x + x,
      y: binPlace.y + y,
      crumple: 1,
      turn: readBallTurn(position),
    }
  }

  function toss(thing: TossBinThing, from: Pose) {
    const slot = slots.current.get(thing.id)
    const ballPose = findBallPose(tossedThings.length)

    changeTossedIds([...chosenIds, thing.id])
    setNews(words.tossedNews(thing.name))

    if (slot == null) {
      return
    }

    changeAir({
      id: thing.id,
      size: slot,
      pose: from,
      flight: {
        from,
        to: { ...ballPose, turn: ballPose.turn + 360 },
        height: 74,
        milliseconds: 640,
        landing: 'bounce',
      },
      isBehindFront: true,
    })
  }

  function takeBack(thing: TossBinThing, from: Pose) {
    changeTossedIds(
      chosenIds.filter(function staysInBin(id) {
        return id != thing.id
      }),
    )
    setNews(words.backNews(thing.name))
    flyToSlot(thing, from, 46)
  }

  function flyToSlot(thing: TossBinThing, from: Pose, height: number) {
    const slot = slots.current.get(thing.id)

    if (slot == null) {
      changeAir(null)
      return
    }

    changeAir({
      id: thing.id,
      size: slot,
      pose: from,
      flight: {
        from,
        to: { ...slot.middle, crumple: 0, turn: 0 },
        height,
        milliseconds: 420,
        landing: 'soft',
      },
      isBehindFront: from.crumple > 0,
    })
  }

  function readBallPoseOf(thing: TossBinThing) {
    return findBallPose(tossedThings.indexOf(thing))
  }

  function readFlatPoseOf(thing: TossBinThing): Pose {
    const middle = slots.current.get(thing.id)?.middle ?? mouth

    return { ...middle, crumple: 0, turn: 0 }
  }

  function startHold(thing: TossBinThing, event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    hold.current = {
      thingId: thing.id,
      startX: pageX,
      startY: pageY,
      hasMoved: false,
      hasSlippedFree: false,
      moves: [],
      carried: null,
    }
  }

  function carry(carried: AirThing) {
    if (hold.current != null) {
      hold.current.carried = carried
    }

    changeAir(carried)
  }

  function isStillHeld(thing: TossBinThing) {
    return hold.current?.thingId == thing.id
  }

  // How far the finger is from where it began, once it really moves.
  function followFinger(event: GestureResponderEvent): Place | null {
    if (hold.current == null) {
      return null
    }

    const { pageX, pageY, timestamp } = event.nativeEvent
    const moved = {
      x: pageX - hold.current.startX,
      y: pageY - hold.current.startY,
    }

    if (Math.hypot(moved.x, moved.y) > PRESS_REACH) {
      hold.current.hasMoved = true
    }

    hold.current.moves = [
      ...hold.current.moves,
      { at: timestamp, ...moved },
    ].slice(-KEPT_MOVES)

    if (hold.current.hasMoved == false) {
      return null
    }

    return moved
  }

  function readSpeed(now: number): Place {
    const moves = hold.current?.moves ?? []

    const movesRight = moves.map(function readRight({ at, x }) {
      return { at, travel: x }
    })
    const movesDown = moves.map(function readDown({ at, y }) {
      return { at, travel: y }
    })

    return {
      x: readFlickSpeed(movesRight, now),
      y: readFlickSpeed(movesDown, now),
    }
  }

  function carryThing(thing: TossBinThing, event: GestureResponderEvent) {
    const moved = followFinger(event)
    const slot = slots.current.get(thing.id)

    if (moved == null || slot == null || tossedThings.includes(thing)) {
      return
    }

    if (air?.id != thing.id) {
      vibrate('tick')
    }

    const speed = readSpeed(event.nativeEvent.timestamp)
    const tilt = keepBetween(speed.x * 9, -14, 14)

    carry({
      id: thing.id,
      size: slot,
      pose: {
        x: slot.middle.x + moved.x,
        y: slot.middle.y + moved.y,
        crumple: 0,
        turn: tilt,
      },
      flight: null,
      isBehindFront: false,
    })
  }

  function letThingGo(thing: TossBinThing, event: GestureResponderEvent) {
    const isPress = hold.current?.hasMoved == false
    const carried = hold.current?.carried
    const speed = readSpeed(event.nativeEvent.timestamp)

    hold.current = null

    if (isPress) {
      pressSlot(thing)
      return
    }

    if (carried == null || tossedThings.includes(thing)) {
      return
    }

    if (goesIntoBin({ at: carried.pose, mouth, speed })) {
      toss(thing, carried.pose)
      return
    }

    flyToSlot(thing, carried.pose, 0)
  }

  // The phone took the finger away, for example for a call.
  function loseThing(thing: TossBinThing) {
    const carried = hold.current?.carried

    hold.current = null

    if (carried != null && tossedThings.includes(thing) == false) {
      flyToSlot(thing, carried.pose, 0)
    }
  }

  function pressSlot(thing: TossBinThing) {
    if (tossedThings.includes(thing)) {
      takeBack(thing, readBallPoseOf(thing))
      return
    }

    toss(thing, readFlatPoseOf(thing))
  }

  function holdTopBall(event: GestureResponderEvent) {
    if (topThing != null) {
      startHold(topThing, event)
    }

    return KEEP_FINGER
  }

  function pullBall(event: GestureResponderEvent) {
    const moved = followFinger(event)

    // The app may have changed the bin since the finger took hold.
    if (moved == null || topThing == null || isStillHeld(topThing) == false) {
      return
    }

    const slot = slots.current.get(topThing.id)

    if (slot == null) {
      return
    }

    if (isFree(-moved.y) && hold.current?.hasSlippedFree == false) {
      hold.current.hasSlippedFree = true
      vibrate('tick')
      swingBin(-0.4)
    }

    const ballPose = readBallPoseOf(topThing)
    const heldPlace = {
      x: ballPose.x + feelSideways(moved.x, -moved.y),
      y: ballPose.y - feelPull(-moved.y),
    }

    // Down there is the floor of the bin.
    const place = { ...heldPlace, y: Math.min(heldPlace.y, ballPose.y) }
    const crumple = readCrumpleInHand(place, mouth)

    carry({
      id: topThing.id,
      size: slot,
      pose: { ...place, crumple, turn: ballPose.turn * crumple },
      flight: null,
      isBehindFront: true,
    })
  }

  function letBallGo() {
    const isPress = hold.current?.hasMoved == false
    const carried = hold.current?.carried

    hold.current = null

    if (isPress) {
      takeTopThingBack()
      return
    }

    if (topThing == null || carried?.id != topThing.id) {
      return
    }

    if (isPulledOut(carried.pose, mouth)) {
      takeBack(topThing, carried.pose)
      return
    }

    dropBall(carried)
  }

  // The phone took the finger away. Nobody decided anything.
  function loseBall() {
    const carried = hold.current?.carried

    hold.current = null

    if (carried != null) {
      dropBall(carried)
    }
  }

  function dropBall(carried: AirThing) {
    if (topThing?.id != carried.id) {
      return
    }

    changeAir({
      ...carried,
      flight: {
        from: carried.pose,
        to: readBallPoseOf(topThing),
        height: 0,
        milliseconds: 260,
        landing: 'bounce',
      },
    })
  }

  function takeTopThingBack() {
    if (topThing != null && disabled == false) {
      takeBack(topThing, readBallPoseOf(topThing))
    }
  }

  function takesBinTouch() {
    return topThing != null && disabled == false
  }

  function handleBinKeyDown(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key != 'Enter' && key != ' ') {
      return
    }

    // The space bar would also scroll the page.
    event.preventDefault()

    if (repeat != true) {
      takeTopThingBack()
    }
  }

  function handleBinClick(event: GestureResponderEvent) {
    if (isScreenReaderClick(event.nativeEvent)) {
      takeTopThingBack()
    }
  }

  function measureControl(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setControlSize({ width, height })
  }

  let binLabel = words.emptyBin
  let binLine = words.emptyBin

  if (topThing != null) {
    binLabel = words.takeBack(topThing.name)
    binLine = words.countInBin(tossedThings.length)
  }

  const isHeldOverBin =
    air != null &&
    air.flight == null &&
    air.isBehindFront == false &&
    isOverBin(air.pose, mouth)

  const airThing = things.find(function isInTheAir({ id }) {
    return id == air?.id
  })

  const binSwing = {
    transform: [
      {
        rotate: lean.interpolate({
          inputRange: [-1, 1],
          outputRange: ['-4deg', '4deg'],
        }),
      },
    ],
  }

  function showAirThing(isBehindFront: boolean) {
    if (
      air == null ||
      pose == null ||
      airThing == null ||
      air.isBehindFront != isBehindFront
    ) {
      return null
    }

    return (
      <AirThingPicture air={air} pose={pose}>
        {renderThing(airThing)}
      </AirThingPicture>
    )
  }

  return (
    <View onLayout={measureControl} style={[styles.control, style]}>
      <View style={styles.desk}>
        {things.map(function showSlot(thing) {
          const isTossed = tossedThings.includes(thing)
          let label = words.toss(thing.name)

          if (isTossed) {
            label = words.takeBack(thing.name)
          }

          function measureSlot(event: LayoutChangeEvent) {
            slots.current.set(thing.id, readSlotPlace(event))
          }

          function holdThing(event: GestureResponderEvent) {
            startHold(thing, event)

            return KEEP_FINGER
          }

          function moveThing(event: GestureResponderEvent) {
            carryThing(thing, event)
          }

          function letGo(event: GestureResponderEvent) {
            letThingGo(thing, event)
          }

          function lose() {
            loseThing(thing)
          }

          function press() {
            pressSlot(thing)
          }

          return (
            <TossBinSlot
              disabled={disabled}
              isAway={isTossed || air?.id == thing.id}
              key={thing.id}
              label={label}
              onHold={holdThing}
              onLetGo={letGo}
              onLose={lose}
              onMeasure={measureSlot}
              onMove={moveThing}
              onPress={press}
            >
              {renderThing(thing)}
            </TossBinSlot>
          )
        })}
      </View>

      <View pointerEvents="none" style={styles.binPlace}>
        <Animated.View style={[styles.bin, keepsLeftOnLeft(), binSwing]}>
          <BinBack />
          {tossedThings.map(function showBall(thing, position) {
            const { x, y } = findBallPlace(position)

            if (thing.id == air?.id) {
              return null
            }

            return (
              <View
                key={thing.id}
                style={[
                  styles.ball,
                  { left: x - BALL_SIDE / 2, top: y - BALL_SIDE / 2 },
                ]}
              >
                <PaperBall turn={readBallTurn(position)} />
              </View>
            )
          })}
        </Animated.View>
      </View>

      {showAirThing(true)}

      <View pointerEvents="box-none" style={styles.binPlace}>
        <View
          accessibilityActions={[{ name: 'activate', label: binLabel }]}
          accessibilityLabel={binLabel}
          accessibilityRole="button"
          // With aria-disabled, it would lose the focus after the last thing, in
          // the browser of an Expo 58 app. Its name then says that it is empty.
          accessibilityState={{ disabled: takesBinTouch() == false }}
          accessible
          onAccessibilityAction={takeTopThingBack}
          onKeyDown={handleBinKeyDown}
          onResponderGrant={holdTopBall}
          onResponderMove={pullBall}
          onResponderRelease={letBallGo}
          onResponderTerminate={loseBall}
          onResponderTerminationRequest={keepTouch}
          onStartShouldSetResponder={takesBinTouch}
          style={[styles.bin, styles.binTouch, disabled && styles.disabled]}
          tabIndex={0}
          {...(Platform.OS == 'web' && { onClick: handleBinClick })}
        >
          <Animated.View pointerEvents="none" style={binSwing}>
            <BinFront isOpenForThing={isHeldOverBin} />
          </Animated.View>
        </View>
      </View>

      <Text numberOfLines={1} style={styles.binLine}>
        {binLine}
      </Text>

      {showAirThing(false)}

      <Announcement words={news} />
    </View>
  )
}

function showPaperNote(thing: TossBinThing) {
  return <PaperNote detail={thing.detail} name={thing.name} />
}

interface PaperNoteProps {
  name: string
  detail: string | undefined
}

function PaperNote({ name, detail }: PaperNoteProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.note}>
      <Text numberOfLines={2} style={styles.noteName}>
        {name}
      </Text>
      {detail != null && (
        <Text numberOfLines={1} style={styles.noteDetail}>
          {detail}
        </Text>
      )}
    </View>
  )
}

const PRESS_REACH = 6
const KEPT_MOVES = 12

const LINE_ROOM = 32
const ROOM_ABOVE_BIN = 24

function readBinPlace(controlSize: ThingSize | null): Place {
  if (controlSize == null) {
    return { x: 0, y: 0 }
  }

  return {
    x: (controlSize.width - BIN_WIDTH) / 2,
    y: controlSize.height - LINE_ROOM - BIN_HEIGHT,
  }
}

// The cells hang over the edge of the control by half a gap.
function readSlotPlace(event: LayoutChangeEvent): SlotPlace {
  const { x, y, width, height } = event.nativeEvent.layout

  return {
    middle: {
      x: x + width / 2 - CELL_GAP / 2,
      y: y + height / 2 - CELL_GAP / 2,
    },
    width: width - CELL_GAP,
    height: height - CELL_GAP,
  }
}

function keepTouch() {
  return false
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // A thing in the hand passes over what comes after the bin.
    control: {
      alignSelf: 'stretch',
      paddingBottom: BIN_HEIGHT + LINE_ROOM + ROOM_ABOVE_BIN,
      zIndex: 1,
    },
    desk: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      margin: -CELL_GAP / 2,
    },
    binPlace: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: LINE_ROOM,
      alignItems: 'center',
    },
    bin: {
      width: BIN_WIDTH,
      height: BIN_HEIGHT,
      transformOrigin: '50% 92%',
    },
    binTouch: {
      borderRadius: design.radiusLarge,
      cursor: 'pointer',
      userSelect: 'none',
      ...neverScrolls,
    },
    disabled: {
      cursor: 'auto',
      opacity: design.disabledOpacity,
    },
    ball: {
      position: 'absolute',
    },
    binLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
      textAlign: 'center',
    },
    note: {
      flexGrow: 1,
      justifyContent: 'center',
      gap: 2,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.card,
    },
    noteName: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: design.labelSize * 1.35,
    },
    noteDetail: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
      lineHeight: design.labelSize * 1.3,
    },
  })

  return styles
}

prepareStyles(createStyles)

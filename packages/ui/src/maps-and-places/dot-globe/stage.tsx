import { type ComponentRef, useRef, useState } from 'react'
import {
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { keepBetween } from '../../device/keep-between'
import { scrollsUpAndDown } from '../../device/web-touches'
import {
  type LiftedAnswer,
  useLiftedChange,
} from '../../hooks/use-lifted-change'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useSidewaysDrag } from '../../hooks/use-sideways-drag'
import {
  type FrameTime,
  useVisibleFrames,
} from '../../hooks/use-visible-frames'
import type { MapPlace } from '../places-map/groups'
import { isBrowserShortcut } from '../places-map/keys'
import { BALL_SHARE, DotGlobePicture } from './picture'
import {
  approachPlace,
  findPlaceAt,
  findWay,
  type GlobeArc,
  type GlobePush,
  type GlobeTurn,
  pushTurn,
  readKeyTurn,
} from './sphere'

interface DotGlobeStageProps {
  places: readonly MapPlace[]
  arcs: readonly GlobeArc[]
  chosenPlace: MapPlace | null
  startTurn: GlobeTurn
  // Whether it turns while nobody touches it.
  turnsAlone: boolean
  // Nothing moves then, except under a finger or to a chosen place.
  isPaused: boolean
  // Goes up with every choice, also when it is the same place again.
  choiceCount: number
  label: string
  onPress: (place: MapPlace | null) => void
  onLiftedChange: LiftedAnswer
}

// Where the finger is on the page, or the point between the first two.
interface FingerSpot {
  pageX: number
  pageY: number
  fingerCount: number
}

interface Drag extends FingerSpot {
  at: number
  hasMoved: boolean
  // Up and down is how the page around the globe scrolls.
  isSideways: boolean
}

// Speeds are in degrees a second.
const STANDS_STILL = 0.05

// The ground moves to the east, as it does under the sun.
const OWN_SPEED: GlobePush = { east: -5, north: 0 }
const STILL: GlobePush = { east: 0, north: 0 }

// The share of the way that is left after a second is 1 / e to this power.
const GLIDE_STRENGTH = 5
const SLOWING_STRENGTH = 2.4
const ARRIVED_DEGREES = 0.05

const DRAG_START = 6
const REST_MILLISECONDS = 60
const FASTEST_THROW = 360

const TOUCH_REACH = 22
const TRAVEL_SECONDS = 4

export function DotGlobeStage({
  places,
  arcs,
  chosenPlace,
  startTurn,
  turnsAlone,
  isPaused,
  choiceCount,
  label,
  onPress,
  onLiftedChange,
}: DotGlobeStageProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const [turn, setTurn] = useState(startTurn)
  const [travelShare, setTravelShare] = useState(0)
  const [size, setSize] = useState({ width: 1, height: 1 })
  const [goal, setGoal] = useState(chosenPlace)
  const [lastChoice, setLastChoice] = useState({
    id: chosenPlace?.id,
    count: choiceCount,
  })
  // After a throw or a stop it goes on for a moment.
  const [isRolling, setIsRolling] = useState(false)
  const changeLifted = useLiftedChange(onLiftedChange)

  const area = useRef<ComponentRef<typeof View>>(null)
  const drag = useRef<Drag | null>(null)
  const speed = useRef(STILL)

  const radius = (Math.min(size.width, size.height) / 2) * BALL_SHARE
  const degreesInPoint = 180 / Math.PI / radius

  const isNewChoice =
    chosenPlace?.id != lastChoice.id || choiceCount != lastChoice.count

  // A chosen place turns to the front, wherever it was chosen.
  if (isNewChoice) {
    setLastChoice({ id: chosenPlace?.id, count: choiceCount })
    setGoal(chosenPlace)
  }

  const isTurningAlone =
    turnsAlone &&
    isPaused == false &&
    isMotionReduced == false &&
    chosenPlace == null
  const isMotionWanted =
    isTurningAlone || goal != null || (isRolling && isMotionReduced == false)

  // While nothing moves, nothing is drawn either.
  useVisibleFrames(
    area,
    isMotionWanted,
    function moveGlobe({ step }: FrameTime) {
      if (isTurningAlone) {
        setTravelShare((travelShare + step / TRAVEL_SECONDS) % 1)
      }

      if (drag.current != null) {
        return
      }

      if (goal != null) {
        turnToGoal(goal, step)
        return
      }

      turnAlone(step)
    },
  )

  function turnToGoal(place: MapPlace, step: number) {
    let share = 1 - Math.exp(-step * GLIDE_STRENGTH)

    if (isMotionReduced) {
      share = 1
    }

    const nextTurn = approachPlace(turn, place, share)
    const way = findWay(nextTurn, place)

    speed.current = STILL
    setIsRolling(false)
    setTurn(nextTurn)

    if (Math.hypot(way.east, way.north) < ARRIVED_DEGREES) {
      setGoal(null)
    }
  }

  // After a throw it slows down to its own speed.
  function turnAlone(step: number) {
    let ownSpeed = STILL

    if (isTurningAlone) {
      ownSpeed = OWN_SPEED
    }

    const share = 1 - Math.exp(-step * SLOWING_STRENGTH)
    const { east, north } = speed.current

    speed.current = {
      east: east + (ownSpeed.east - east) * share,
      north: north + (ownSpeed.north - north) * share,
    }

    const { east: eastSpeed, north: northSpeed } = speed.current

    if (Math.hypot(eastSpeed, northSpeed) < STANDS_STILL) {
      setIsRolling(false)
      return
    }

    setIsRolling(true)
    setTurn(
      pushTurn(turn, {
        east: eastSpeed * step,
        north: northSpeed * step,
      }),
    )
  }

  function handleLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setSize({ width, height })
  }

  function takesFinger() {
    return true
  }

  function startDrag(event: GestureResponderEvent) {
    drag.current = {
      ...readFingerSpot(event),
      at: event.timeStamp,
      hasMoved: false,
      isSideways: false,
    }
    speed.current = STILL
  }

  function followDrag(event: GestureResponderEvent) {
    const last = drag.current

    if (last == null) {
      return
    }

    const spot = readFingerSpot(event)

    // A finger came or went, so the drag goes on from here.
    if (spot.fingerCount != last.fingerCount) {
      drag.current = { ...last, ...spot, at: event.timeStamp }
      speed.current = STILL
      return
    }

    const right = spot.pageX - last.pageX
    const down = spot.pageY - last.pageY

    if (last.hasMoved == false && Math.hypot(right, down) < DRAG_START) {
      return
    }

    const push = { east: -right * degreesInPoint, north: down * degreesInPoint }
    const seconds = Math.max(event.timeStamp - last.at, 1) / 1000
    const startsSideways =
      last.hasMoved == false && Math.abs(right) > Math.abs(down)
    const isSideways = last.isSideways || startsSideways

    drag.current = {
      ...spot,
      at: event.timeStamp,
      hasMoved: true,
      isSideways,
    }
    changeLifted(isSideways)
    speed.current = {
      east: limitSpeed(push.east / seconds),
      north: limitSpeed(push.north / seconds),
    }

    pushByHand(push)
  }

  // Several of these can come before the next drawing, and all of them count.
  function pushByHand(push: GlobePush) {
    setGoal(null)
    setTurn(function pushOn(latestTurn) {
      return pushTurn(latestTurn, push)
    })
  }

  function letGo(event: GestureResponderEvent) {
    const last = drag.current

    drag.current = null
    changeLifted(false)

    if (last == null) {
      return
    }

    if (last.hasMoved == false) {
      pressSpot(event)
      return
    }

    // A finger that rested before it let go doesn't throw the globe.
    if (event.timeStamp - last.at > REST_MILLISECONDS) {
      speed.current = STILL
      return
    }

    setIsRolling(true)
  }

  function pressSpot(event: GestureResponderEvent) {
    const { locationX, locationY } = event.nativeEvent

    onPress(
      findPlaceAt(places, turn, {
        right: (locationX - size.width / 2) / radius,
        down: (locationY - size.height / 2) / radius,
        reach: TOUCH_REACH / radius,
      }),
    )
  }

  // Such as when the page takes the finger to scroll.
  function stopDrag() {
    drag.current = null
    speed.current = STILL
    changeLifted(false)
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    hearsEveryMove: true,
    canStart: takesFinger,
    onStart: startDrag,
    onMove: followDrag,
    onEnd: letGo,
    onLose: stopDrag,
  })

  function handleKeyDown(event: KeyDownEvent) {
    if (isBrowserShortcut(event.nativeEvent)) {
      return
    }

    const push = readKeyTurn(event.nativeEvent.key)

    if (push != null) {
      // The arrows would also scroll the page.
      event.preventDefault()
      speed.current = STILL
      pushByHand(push)
    }
  }

  function pickTravelShare(): number | null {
    if (isMotionReduced || turnsAlone == false) {
      return null
    }

    return travelShare
  }

  return (
    <View style={StyleSheet.absoluteFill} {...frameTouches}>
      <View
        accessibilityLabel={label}
        accessible={true}
        onKeyDown={handleKeyDown}
        onLayout={handleLayout}
        ref={area}
        role="application"
        style={[styles.stage, scrollsUpAndDown]}
        tabIndex={0}
        {...pictureTouches}
      >
        <View style={styles.picture}>
          <DotGlobePicture
            arcs={arcs}
            chosenId={chosenPlace?.id ?? null}
            places={places}
            travelShare={pickTravelShare()}
            turn={turn}
          />
        </View>
      </View>
    </View>
  )
}

function readFingerSpot(event: GestureResponderEvent): FingerSpot {
  const { touches, pageX, pageY } = event.nativeEvent
  const [first = { pageX, pageY }, second = first] = touches

  return {
    pageX: (first.pageX + second.pageX) / 2,
    pageY: (first.pageY + second.pageY) / 2,
    fingerCount: touches.length,
  }
}

function limitSpeed(degreesInSecond: number): number {
  return keepBetween(degreesInSecond, -FASTEST_THROW, FASTEST_THROW)
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    stage: {
      ...StyleSheet.absoluteFill,
      borderRadius: design.radiusExtraLarge,
      userSelect: 'none',
    },
    picture: {
      flex: 1,
      pointerEvents: 'none',
    },
  })

  return styles
}

prepareStyles(createStyles)

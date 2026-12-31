import {
  type ComponentRef,
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type StyleProp,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import { useMovingPose } from '../hooks/use-moving-pose'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import {
  useMarkerStrength,
  useSelectionMotion,
} from '../hooks/use-selection-motion'
import { MarkerLane } from './moving-marker'
import {
  createRestingMark,
  isMarkStill,
  isSamePlace,
  isTouchedByMark,
  type MarkPose,
  moveMark,
  readMarkBox,
  readTripStart,
  type StopFrame,
} from './travelling-mark-places'

type NodeRef = RefObject<ComponentRef<typeof View> | null>

interface Stop {
  node: NodeRef
  // At rest a chosen stop draws its own mark. It waits while the travelling mark
  // is on its way.
  setWaiting: (isWaiting: boolean) => void
}

interface StopPlace {
  stop: Stop
  frame: StopFrame
}

interface Trip {
  // The same number goes on from where the mark is, a new one starts afresh.
  flight: number
  to: Stop
  start: StopFrame
  goal: StopFrame
  // The stops with words that show on the mark. Not measured yet is null.
  places: readonly StopPlace[] | null
}

interface MarkRoom {
  arrive: (stop: Stop, isNew: boolean) => void
  leave: (stop: Stop) => void
  holdWords: (stop: Stop, wordsOnMark: ReactNode) => void
  dropWords: (stop: Stop) => void
  readWords: (stop: Stop) => ReactNode
  addBarrier: (barrier: NodeRef) => void
  removeBarrier: (barrier: NodeRef) => void
  holdLane: (laneNode: NodeRef) => void
  followMark: (mark: MarkOnItsWay) => void
}

interface MarkOnItsWay {
  box: StopFrame
  shownTrip: Trip
  isAtGoal: boolean
}

interface MarkLook {
  markStyle: StyleProp<ViewStyle>
  radius: number
  // Between joined stops it ends in straight edges and is only round on its way.
  joined?: boolean
  // How high it jumps on its way sideways, over the words between two stops.
  hopHeight?: number
}

interface TravellingMarkRoomProps extends MarkLook, ViewProps {
  // Over its stops instead of behind their words. Stops that give the mark their
  // words in its own color need this.
  inFront?: boolean
  ref?: NodeRef
  style?: StyleProp<ViewStyle>
}

interface TravellingMarkProps extends MarkLook {
  room: MarkRoom
  trip: Trip
}

interface WordsOnMarkProps {
  room: MarkRoom
  places: readonly StopPlace[]
  box: StopFrame
}

interface MarkStop {
  stopRef: NodeRef
  hasOwnMark: boolean
}

// Any choices inside, however deep, share one mark that glides between them.
export function TravellingMarkRoom({
  children,
  markStyle,
  radius,
  joined = false,
  hopHeight = 0,
  inFront = false,
  ...view
}: TravellingMarkRoomProps) {
  const laneNode = useRef<ComponentRef<typeof View>>(null)
  const isMotionReduced = useReducedMotion()
  const selectionMotion = useSelectionMotion()
  const canTravel = selectionMotion == 'liquid' && isMotionReduced == false
  const [trip, setTrip] = useState<Trip | null>(null)
  const [room] = useState(function openRoom() {
    return createMarkRoom(setTrip)
  })

  useLayoutEffect(
    function showTheLane() {
      room.holdLane(laneNode)
    },
    [room],
  )

  if (canTravel == false) {
    return <View {...view}>{children}</View>
  }

  const lane = (
    <MarkerLane key="lane">
      <View ref={laneNode} style={styles.lane}>
        {trip != null && (
          <TravellingMark
            hopHeight={hopHeight}
            joined={joined}
            key={trip.flight}
            markStyle={markStyle}
            radius={radius}
            room={room}
            trip={trip}
          />
        )}
      </View>
    </MarkerLane>
  )

  return (
    <SharedMarkRoom value={room}>
      <View {...view}>
        {inFront == false && lane}
        {children}
        {inFront && lane}
      </View>
    </SharedMarkRoom>
  )
}

function TravellingMark({
  room,
  trip,
  markStyle,
  radius,
  joined = false,
  hopHeight = 0,
}: TravellingMarkProps) {
  const strength = useMarkerStrength()
  const { goal } = trip

  const pose = useMovingPose<MarkPose>({
    restingPose: createRestingMark(goal),
    startPose: createRestingMark(trip.start),
    movePose: function moveToGoal({ pose: lastPose, seconds }) {
      return moveMark({ pose: lastPose, goal, strength, seconds, hopHeight })
    },
    isStill: function isAtGoal(lastPose) {
      return isMarkStill(lastPose, goal)
    },
  })
  const box = readMarkBox({ pose, strength })

  useLayoutEffect(function tellTheRoom() {
    const isAtGoal = isMarkStill(pose, goal)

    room.followMark({ box, shownTrip: trip, isAtGoal })
  })

  let shownRadius = Math.min(radius, box.height / 2)

  if (joined) {
    const lift = Math.max(pose.across.lift.at, pose.down.lift.at)

    shownRadius = radius * Math.min(Math.max(lift, 0), 1)
  }

  return (
    <View
      style={[
        markStyle,
        styles.mark,
        {
          width: box.width,
          height: box.height,
          borderRadius: shownRadius,
          transform: [{ translateX: box.left }, { translateY: box.top }],
        },
      ]}
    >
      {trip.places != null && (
        <WordsOnMark box={box} places={trip.places} room={room} />
      )}
    </View>
  )
}

// The words the mark passes, in its own color and cut off at its edge. They lie
// where the real ones do, so they stand still while the mark moves over them.
function WordsOnMark({ room, places, box }: WordsOnMarkProps) {
  const wordsFromTheLane = {
    transform: [{ translateX: -box.left }, { translateY: -box.top }],
  }

  return (
    <View style={[styles.words, wordsFromTheLane]}>
      {places.map(function showTouchedStop({ stop, frame }) {
        if (isTouchedByMark(frame, box) == false) {
          return null
        }

        return (
          <View
            key={`${frame.left} ${frame.top}`}
            style={[styles.words, frame]}
          >
            {room.readWords(stop)}
          </View>
        )
      })}
    </View>
  )
}

// One place where the mark can stand. Outside a room it is an ordinary choice.
// A mark that lies in front needs the whole stop again in the mark's color.
export function useMarkStop(
  isChosen: boolean,
  wordsOnMark: ReactNode = null,
): MarkStop {
  const room = useContext(SharedMarkRoom)
  const stopRef = useRef<ComponentRef<typeof View>>(null)
  const isNew = useRef(true)
  const [isWaiting, setIsWaiting] = useState(false)
  const [stop] = useState<Stop>(function createStop() {
    return { node: stopRef, setWaiting: setIsWaiting }
  })

  useLayoutEffect(
    function lendWords() {
      if (room == null || wordsOnMark == null) {
        return
      }

      room.holdWords(stop, wordsOnMark)

      return function takeWordsBack() {
        room.dropWords(stop)
      }
    },
    [room, stop, wordsOnMark],
  )

  // Before the next picture, or the mark would show in two places at once.
  useLayoutEffect(
    function callTheMark() {
      if (room == null || isChosen == false) {
        return
      }

      room.arrive(stop, isNew.current)

      return function letTheMarkGo() {
        room.leave(stop)
      }
    },
    [isChosen, room, stop],
  )

  useEffect(function growOld() {
    isNew.current = false
  }, [])

  if (room == null) {
    return { stopRef, hasOwnMark: isChosen }
  }

  return { stopRef, hasOwnMark: isChosen && isWaiting == false }
}

// The mark never flies over a barrier, such as the "…" between page numbers.
export function useMarkBarrier(): NodeRef {
  const room = useContext(SharedMarkRoom)
  const barrierRef = useRef<ComponentRef<typeof View>>(null)

  useLayoutEffect(
    function standInTheWay() {
      if (room == null) {
        return
      }

      room.addBarrier(barrierRef)

      return function stepAside() {
        room.removeBarrier(barrierRef)
      }
    },
    [room],
  )

  return barrierRef
}

function createMarkRoom(showTrip: (trip: Trip | null) => void): MarkRoom {
  const barriers = new Set<NodeRef>()
  const wordsOfStops = new Map<Stop, ReactNode>()
  let laneNode: NodeRef | null = null
  let trip: Trip | null = null
  let markBox: StopFrame | null = null
  let leftStop: Stop | null = null
  let hasArrived = false

  function readFrame(node: NodeRef) {
    return readFrameInLane(node, laneNode)
  }

  function endTrip() {
    trip?.to.setWaiting(false)
    trip = null
    markBox = null
    showTrip(null)
  }

  // A stop that lets go and one that is chosen belong together only when both
  // happen in the same step.
  function finishStepLater() {
    Promise.resolve().then(function finishStep() {
      if (leftStop != null && trip?.to == leftStop) {
        endTrip()
      }

      leftStop = null
      hasArrived = false
    })
  }

  function leave(stop: Stop) {
    leftStop = leftStop ?? stop
    finishStepLater()
  }

  function arrive(stop: Stop, isNew: boolean) {
    const lastStop = leftStop

    // Where a page and its group are both marked, only the first one glides.
    if (hasArrived) {
      return
    }

    hasArrived = true
    leftStop = null
    finishStepLater()

    if (lastStop == stop || (lastStop == null && isNew)) {
      return
    }

    const target = readFrame(stop.node)

    if (target == null || target.width == 0) {
      endTrip()
      return
    }

    startTrip(lastStop, stop, target)
  }

  function startTrip(lastStop: Stop | null, stop: Stop, target: StopFrame) {
    let from = markBox

    if (from == null && lastStop != null) {
      from = readFrame(lastStop.node)
    }

    const start = readTripStart({
      from,
      to: target,
      barriers: listBarrierFrames(),
    })
    const isGoingOn = trip != null && start == from
    let flight = trip?.flight ?? 0

    if (isGoingOn == false) {
      flight += 1
    }

    trip?.to.setWaiting(false)
    stop.setWaiting(true)
    trip = { flight, to: stop, start, goal: target, places: null }
    showTrip(trip)
  }

  // Its goal is measured again on every picture, because a list may scroll and a
  // group may open while the mark is on its way.
  function followMark({ box, shownTrip, isAtGoal }: MarkOnItsWay) {
    // Another stop was chosen a moment ago, and the mark is told next.
    if (trip == null || trip != shownTrip) {
      return
    }

    const target = readFrame(trip.to.node)

    if (target == null) {
      endTrip()
      return
    }

    const hasMovedAway = isSamePlace(target, trip.goal) == false

    if (isAtGoal && hasMovedAway == false) {
      endTrip()
      return
    }

    // Only now every stop of this step is on the screen and can be measured.
    if (trip.places == null || hasMovedAway) {
      trip = { ...trip, goal: target, places: listPlacesWithWords() }
      showTrip(trip)
    }

    markBox = box
  }

  function listPlacesWithWords() {
    const places: StopPlace[] = []

    for (const stop of wordsOfStops.keys()) {
      const frame = readFrame(stop.node)

      if (frame != null) {
        places.push({ stop, frame })
      }
    }

    return places
  }

  function listBarrierFrames() {
    const frames: StopFrame[] = []

    for (const barrier of barriers) {
      const frame = readFrame(barrier)

      if (frame != null) {
        frames.push(frame)
      }
    }

    return frames
  }

  return {
    arrive,
    leave,
    followMark,
    holdLane: function holdLane(shownLane) {
      laneNode = shownLane
    },
    holdWords: function holdWords(stop, wordsOnMark) {
      wordsOfStops.set(stop, wordsOnMark)
    },
    dropWords: function dropWords(stop) {
      wordsOfStops.delete(stop)
    },
    readWords: function readWords(stop) {
      return wordsOfStops.get(stop)
    },
    addBarrier: function addBarrier(barrier) {
      barriers.add(barrier)
    },
    removeBarrier: function removeBarrier(barrier) {
      barriers.delete(barrier)
    },
  }
}

// Counted from the lane the mark is drawn in. A page may show a control smaller
// than it is, so the places on screen are turned back into its own size.
function readFrameInLane(
  node: NodeRef,
  laneNode: NodeRef | null,
): StopFrame | null {
  const lane = laneNode?.current
  const place = node.current?.getBoundingClientRect()

  if (lane == null || place == null) {
    return null
  }

  const lanePlace = lane.getBoundingClientRect()
  let scale = lanePlace.width / lane.offsetWidth

  if (Number.isFinite(scale) == false || Math.abs(scale - 1) < 0.01) {
    scale = 1
  }

  return {
    left: (place.left - lanePlace.left) / scale,
    top: (place.top - lanePlace.top) / scale,
    width: place.width / scale,
    height: place.height / scale,
  }
}

const styles = StyleSheet.create({
  lane: {
    ...StyleSheet.absoluteFill,
  },
  mark: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  words: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
})

const SharedMarkRoom = createContext<MarkRoom | null>(null)

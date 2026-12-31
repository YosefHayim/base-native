// One wheel: the drag, the flick, the scroll, the keys and the snap.
import {
  type Dispatch,
  type SetStateAction,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  PanResponder,
  type StyleProp,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useVibration } from '../design/design-provider'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text'
import {
  clampChoicePlace,
  clampWheelTravel,
  pickLastPlace,
  pickWheelRest,
  type WheelChoice,
} from './wheel-picker-choices'
import {
  keepRecentMoves,
  readFlickSpeed,
  readRollDistance,
  readRollMilliseconds,
  type WheelMove,
} from './wheel-picker-roll'
import { useScrollTurns } from './wheel-picker-scroll'

const SNAP_MILLISECONDS = 200
// A turned mouse wheel sends its steps closer together than this.
const TURN_MILLISECONDS = 120
// Digits stay in a narrow column. A longer word takes twice that share
// so the resting label is not clipped on a phone-width preview.
const SHORT_LABEL_LENGTH = 3

// How one wheel looks. The styles come from wheel-picker.tsx.
export interface WheelLaneLooks {
  lane: StyleProp<ViewStyle>
  shortLane: StyleProp<ViewStyle>
  wideLane: StyleProp<ViewStyle>
  band: StyleProp<ViewStyle>
  stack: StyleProp<ViewStyle>
  choice: StyleProp<TextStyle>
  restingChoice: StyleProp<TextStyle>
  nearChoice: StyleProp<TextStyle>
  farChoice: StyleProp<TextStyle>
}

interface WheelDrag {
  grantDown: number
  grantTravel: number
  isDragging: boolean
  // Also while it rolls on after a hand let go.
  isTurnedByHand: boolean
  moves: readonly WheelMove[]
  snap: ReturnType<typeof Animated.timing> | null
  travel: number
  turnEnd: ReturnType<typeof setTimeout> | null
}

interface WheelLaneSession {
  choiceCount: number
  choiceHeight: number
  drag: WheelDrag
  timeScale: number
  onRestChoice: (nextIndex: number) => void
  setShownIndex: Dispatch<SetStateAction<number>>
  shift: Animated.Value
}

interface WheelColumnLaneProps {
  choices: readonly WheelChoice[]
  choiceHeight: number
  looks: WheelLaneLooks
  onRestChoice: (nextIndex: number) => void
  restingIndex: number
}

export function WheelColumnLane({
  choices,
  choiceHeight,
  looks,
  onRestChoice,
  restingIndex,
}: WheelColumnLaneProps) {
  const vibrate = useVibration()
  const timeScale = useTimeScale()
  const shift = useAnimatedValue(-restingIndex * choiceHeight)
  const [shownIndex, setShownIndex] = useState(restingIndex)
  const feltIndex = useRef(restingIndex)
  const laneHost = useRef<ViewInstance>(null)
  const laneRef = useRef<WheelLaneSession>({
    choiceCount: choices.length,
    choiceHeight,
    drag: {
      grantDown: 0,
      grantTravel: restingIndex * choiceHeight,
      isDragging: false,
      isTurnedByHand: false,
      moves: [],
      snap: null,
      travel: restingIndex * choiceHeight,
      turnEnd: null,
    },
    timeScale,
    onRestChoice,
    setShownIndex,
    shift,
  })
  const [pan, setPan] = useState<ReturnType<typeof PanResponder.create> | null>(
    null,
  )

  useLayoutEffect(function rememberLane() {
    laneRef.current.choiceCount = choices.length
    laneRef.current.choiceHeight = choiceHeight
    laneRef.current.timeScale = timeScale
    laneRef.current.onRestChoice = onRestChoice
    laneRef.current.setShownIndex = setShownIndex
    laneRef.current.shift = shift
  })

  useLayoutEffect(function connectLanePan() {
    function claimDrag() {
      return true
    }

    function beginDrag(event: GestureResponderEvent) {
      const laneLive = laneRef.current

      stopWaitingForTurns(laneLive)
      laneLive.drag.isDragging = true
      laneLive.drag.isTurnedByHand = true
      laneLive.drag.moves = []
      laneLive.drag.grantDown = event.nativeEvent.pageY
      laneLive.shift.stopAnimation(function rememberShift(
        currentShift: number,
      ) {
        const currentTravel = -currentShift

        laneLive.drag.travel = currentTravel
        laneLive.drag.grantTravel = currentTravel
      })
    }

    function dragLane(event: GestureResponderEvent) {
      const laneLive = laneRef.current
      const movedAt = event.nativeEvent.timestamp
      // A finger moving down reveals earlier choices.
      const pulled = laneLive.drag.grantDown - event.nativeEvent.pageY
      const nextTravel = clampWheelTravel(
        laneLive.drag.grantTravel + pulled,
        laneLive.choiceCount,
        laneLive.choiceHeight,
      )
      const nextMove = { at: movedAt, travel: nextTravel }

      laneLive.drag.moves = keepRecentMoves(
        [...laneLive.drag.moves, nextMove],
        movedAt,
      )
      laneLive.drag.travel = nextTravel
      laneLive.shift.setValue(-nextTravel)
    }

    function endDrag(event: GestureResponderEvent) {
      const laneLive = laneRef.current
      const releasedAt = event.nativeEvent.timestamp

      laneLive.drag.isDragging = false
      landLane(laneLive, readFlickSpeed(laneLive.drag.moves, releasedAt))
    }

    function keepDrag() {
      return false
    }

    setPan(
      PanResponder.create({
        onMoveShouldSetPanResponder: claimDrag,
        onPanResponderGrant: beginDrag,
        onPanResponderMove: dragLane,
        onPanResponderRelease: endDrag,
        onPanResponderTerminate: endDrag,
        onPanResponderTerminationRequest: keepDrag,
        onStartShouldSetPanResponder: claimDrag,
      }),
    )
  }, [])

  useEffect(
    function followRestingIndex() {
      const laneLive = laneRef.current

      if (laneLive.drag.isDragging) {
        return
      }

      const nextIndex = clampChoicePlace(restingIndex, choices.length)
      const nextTravel = nextIndex * choiceHeight

      if (laneLive.drag.travel == nextTravel) {
        return
      }

      stopWaitingForTurns(laneLive)
      laneLive.drag.isTurnedByHand = false
      laneLive.drag.travel = nextTravel
      rollLane(laneLive, SNAP_MILLISECONDS)
    },
    [choiceHeight, choices, restingIndex],
  )

  // The bold choice is the one that passes the middle, also while it rolls.
  useEffect(
    function showPassingChoice() {
      const listening = shift.addListener(function readPassing({ value }) {
        const laneLive = laneRef.current
        const passingIndex = pickWheelRest(
          -value,
          laneLive.choiceCount,
          laneLive.choiceHeight,
        )

        if (passingIndex != feltIndex.current) {
          feltIndex.current = passingIndex

          if (laneLive.drag.isTurnedByHand) {
            vibrate('tick')
          }
        }

        laneLive.setShownIndex(passingIndex)
      })

      return function stopShowing() {
        shift.removeListener(listening)
      }
    },
    [shift, vibrate],
  )

  function turnLane(distance: number) {
    const laneLive = laneRef.current

    if (laneLive.drag.isDragging) {
      return
    }

    laneLive.drag.isTurnedByHand = true
    laneLive.drag.travel = clampWheelTravel(
      laneLive.drag.travel + distance,
      laneLive.choiceCount,
      laneLive.choiceHeight,
    )
    rollLane(laneLive, TURN_MILLISECONDS)
    stopWaitingForTurns(laneLive)

    laneLive.drag.turnEnd = setTimeout(function landAfterTurns() {
      landLane(laneLive, 0)
    }, TURN_MILLISECONDS)
  }

  useScrollTurns(laneHost, turnLane)

  function turnWithKeys(event: KeyDownEvent) {
    const wholeLane = choices.length * choiceHeight
    const distances: Record<string, number> = {
      ArrowUp: -choiceHeight,
      ArrowDown: choiceHeight,
      Home: -wholeLane,
      End: wholeLane,
    }
    const distance = distances[event.nativeEvent.key]

    if (distance != null) {
      event.preventDefault()
      turnLane(distance)
    }
  }

  useEffect(function stopSnapWhenLaneUnmounts() {
    return function stopLaneSnap() {
      stopWaitingForTurns(laneRef.current)
      laneRef.current.drag.snap?.stop()
    }
  }, [])

  function showChoice(choice: WheelChoice, place: number) {
    const distance = Math.abs(place - shownIndex)
    const choiceLook = pickChoiceLook(distance, looks)

    // The slot height is fixed, so the label cannot grow with the
    // system text size.
    return (
      <Text
        allowFontScaling={false}
        key={choice.id}
        numberOfLines={1}
        style={[looks.choice, choiceLook]}
      >
        {choice.label}
      </Text>
    )
  }

  const laneShare = pickLaneShare(choices, looks)
  const stackMotion = {
    transform: [{ translateY: shift }],
  }

  return (
    <View
      // A wheel says the choice that rests in the middle.
      accessibilityLabel={choices[shownIndex]?.label}
      accessibilityRole="adjustable"
      aria-valuemax={pickLastPlace(choices.length)}
      aria-valuemin={0}
      aria-valuenow={shownIndex}
      onKeyDown={turnWithKeys}
      ref={laneHost}
      style={[looks.lane, laneShare]}
      tabIndex={0}
      {...pan?.panHandlers}
    >
      <View pointerEvents="none" style={looks.band} />
      <Animated.View pointerEvents="none" style={[looks.stack, stackMotion]}>
        {choices.map(showChoice)}
      </Animated.View>
    </View>
  )
}

// Rolls on for as far as the speed carries, and lands on a choice. The choice
// counts right away, so "Done" never waits for the wheel.
function landLane(laneLive: WheelLaneSession, speed: number) {
  const { choiceCount, choiceHeight, drag } = laneLive
  const restingIndex = pickWheelRest(
    drag.travel + readRollDistance(speed),
    choiceCount,
    choiceHeight,
  )
  const nextTravel = restingIndex * choiceHeight
  const distance = nextTravel - drag.travel

  drag.travel = nextTravel
  rollLane(laneLive, readRollMilliseconds(distance, speed))
  laneLive.onRestChoice(restingIndex)
}

function stopWaitingForTurns({ drag }: WheelLaneSession) {
  if (drag.turnEnd != null) {
    clearTimeout(drag.turnEnd)
    drag.turnEnd = null
  }
}

function rollLane(laneLive: WheelLaneSession, milliseconds: number) {
  laneLive.drag.snap?.stop()

  // JS driver: stopAnimation reports the shift now, so the next drag
  // continues from the pixels on screen. The native driver reports later.
  const snap = Animated.timing(laneLive.shift, {
    duration: milliseconds * laneLive.timeScale,
    easing: Easing.out(Easing.cubic),
    toValue: -laneLive.drag.travel,
    useNativeDriver: false,
  })

  laneLive.drag.snap = snap
  snap.start()
}

function pickLaneShare(choices: readonly WheelChoice[], looks: WheelLaneLooks) {
  const hasOnlyShortLabels = choices.every(function isShort(choice) {
    return choice.label.length <= SHORT_LABEL_LENGTH
  })

  if (hasOnlyShortLabels) {
    return looks.shortLane
  }

  return looks.wideLane
}

function pickChoiceLook(distance: number, looks: WheelLaneLooks) {
  if (distance == 0) {
    return looks.restingChoice
  }

  if (distance == 1) {
    return looks.nearChoice
  }

  return looks.farChoice
}

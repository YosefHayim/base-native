import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  Keyboard,
  type LayoutChangeEvent,
  useWindowDimensions,
} from 'react-native'
import { KEEP_FINGER } from '../../device/keep-finger'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useKeyboardTop } from '../../hooks/use-keyboard-top'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import {
  CLOSED_SHARE,
  type DragTouch,
  pickContentShare,
  pickCoveredShare,
  pickDraggedShare,
  pickLengthTowardEdge,
  pickPressedStop,
  pickRaisedStop,
  pickReleasedStop,
  readOpeningSpeed,
  readPlaceTowardEdge,
  type SheetSide,
} from './rules'

interface SheetMovementSettings {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  edge: SheetSide
  // Without stops the sheet is as large as its content.
  stops: readonly number[] | undefined
  stop: number | undefined
  defaultStop: number | undefined
  onStopChange: ((nextStop: number) => void) | undefined
  // How far below the top of the screen the sheet's own room starts.
  roomTop: number
}

interface SheetDrag {
  startPlace: number
  startShare: number
  share: number
  hasMoved: boolean
  touches: DragTouch[]
}

const MOVE_MILLISECONDS = 280
const DRAG_START_DISTANCE = 4

export function useSheetMovement({
  isOpen,
  changeOpen,
  edge,
  stops,
  stop,
  defaultStop,
  onStopChange,
  roomTop,
}: SheetMovementSettings) {
  const appWindow = useWindowDimensions()
  const keyboardTop = useKeyboardTop()
  const timeScale = useTimeScale()

  const dragRef = useRef<SheetDrag | null>(null)
  const share = useAnimatedValue(CLOSED_SHARE)
  const liftedShare = useAnimatedValue(CLOSED_SHARE)
  const [isMounted, setIsMounted] = useState(false)
  const [releaseCount, setReleaseCount] = useState(0)
  const [storedStop, setStoredStop] = useState<number | null>(null)
  const [cardLength, setCardLength] = useState(0)
  const [screenSize, setScreenSize] = useState({
    width: appWindow.width,
    height: appWindow.height,
  })

  const milliseconds = MOVE_MILLISECONDS * timeScale
  const isKeyboardUp = keyboardTop != null
  let keyboardTopInRoom = keyboardTop

  if (keyboardTop != null) {
    keyboardTopInRoom = keyboardTop - roomTop
  }

  const coveredShare = pickCoveredShare(screenSize.height, keyboardTopInRoom)

  const screenLength = pickLengthTowardEdge(edge, screenSize)
  const contentShare = pickContentShare(cardLength, screenLength)
  const restingStops = stops ?? [contentShare]
  const highestStop = Math.max(...restingStops)
  const lowestStop = Math.min(...restingStops)
  const shownStop = stop ?? storedStop ?? defaultStop ?? lowestStop

  const isWaitingForSize = stops == null && contentShare == 0

  function pickRestingShare() {
    if (isOpen == false) {
      return CLOSED_SHARE
    }

    if (stops == null) {
      return highestStop
    }

    return pickRaisedStop(shownStop, coveredShare)
  }

  const restingShare = pickRestingShare()

  if (isOpen && isMounted == false) {
    setIsMounted(true)
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: a release runs this again, so a sheet whose app keeps its own stop goes back to it
  useEffect(
    function moveToRestingShare() {
      const isDragged = dragRef.current != null
      const isTooEarly = isOpen && isWaitingForSize

      if (isMounted == false || isDragged || isTooEarly) {
        return
      }

      function unmountClosedSheet({ finished }: { finished: boolean }) {
        if (finished && restingShare == CLOSED_SHARE) {
          setIsMounted(false)
          setStoredStop(null)
        }
      }

      Animated.timing(share, {
        toValue: restingShare,
        duration: milliseconds,
        easing: Easing.out(Easing.cubic),
        // The list and the footer must fit the sheet at every height, and the
        // native driver cannot change a height.
        useNativeDriver: false,
      }).start(unmountClosedSheet)
    },
    [
      isMounted,
      isOpen,
      isWaitingForSize,
      milliseconds,
      releaseCount,
      restingShare,
      share,
    ],
  )

  useEffect(
    function liftAboveKeyboard() {
      Animated.timing(liftedShare, {
        toValue: coveredShare,
        duration: milliseconds,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start()
    },
    [coveredShare, liftedShare, milliseconds],
  )

  function measureScreen(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setScreenSize({ width, height })
  }

  function measureCard(event: LayoutChangeEvent) {
    setCardLength(pickLengthTowardEdge(edge, event.nativeEvent.layout))
  }

  function changeStop(nextStop: number) {
    if (nextStop == shownStop) {
      return
    }

    setStoredStop(nextStop)
    onStopChange?.(nextStop)
  }

  function startDrag(event: GestureResponderEvent) {
    const { timestamp } = event.nativeEvent
    const startPlace = readPlaceTowardEdge(edge, event.nativeEvent)

    share.stopAnimation(function rememberStart(startShare) {
      dragRef.current = {
        startPlace,
        startShare,
        share: startShare,
        hasMoved: false,
        touches: [{ place: startPlace, milliseconds: timestamp }],
      }
    })

    if (isKeyboardUp) {
      Keyboard.dismiss()
    }

    return KEEP_FINGER
  }

  function dragSheet(event: GestureResponderEvent) {
    const drag = dragRef.current

    if (drag == null) {
      return
    }

    const place = readPlaceTowardEdge(edge, event.nativeEvent)
    const draggedAway = place - drag.startPlace

    if (Math.abs(draggedAway) >= DRAG_START_DISTANCE) {
      drag.hasMoved = true
    }

    drag.touches.push({ place, milliseconds: event.nativeEvent.timestamp })
    drag.share = pickDraggedShare({
      startShare: drag.startShare,
      draggedAway,
      screenLength,
      highestStop,
    })
    share.setValue(drag.share)
  }

  function releaseSheet(event: GestureResponderEvent) {
    const drag = dragRef.current

    if (drag == null) {
      return
    }

    dragRef.current = null
    setReleaseCount(releaseCount + 1)

    if (drag.hasMoved == false) {
      pressHandle()
      return
    }

    const openingSpeed = readOpeningSpeed(
      drag.touches,
      event.nativeEvent.timestamp,
    )
    const nextStop = pickReleasedStop({
      share: drag.share,
      openingSpeed,
      stops: restingStops,
    })

    if (nextStop == CLOSED_SHARE) {
      changeOpen(false)
      return
    }

    // A sheet without stops has nothing to choose: it goes back to its size.
    if (stops != null) {
      changeStop(nextStop)
    }
  }

  function pressHandle() {
    if (stops != null) {
      changeStop(pickPressedStop(shownStop, stops))
    }
  }

  return {
    share,
    liftedShare,
    coveredShare,
    isMounted,
    isKeyboardUp,
    isWaitingForSize,
    cardLength,
    highestStop,
    lowestStop,
    shownStop,
    changeStop,
    measureCard,
    measureScreen,
    dragHandlers: {
      onResponderGrant: startDrag,
      onResponderMove: dragSheet,
      onResponderRelease: releaseSheet,
      onResponderTerminate: releaseSheet,
      onResponderTerminationRequest: refuseToEndDrag,
      onStartShouldSetResponder: claimTouch,
    },
  }
}

function claimTouch() {
  return true
}

function refuseToEndDrag() {
  return false
}

import { type ComponentRef, type RefObject, useRef } from 'react'
import type { GestureResponderEvent, View } from 'react-native'
import { type LiftedAnswer, useLiftedChange } from '../hooks/use-lifted-change'
import { readFingerOnScreen } from '../lists-and-tables/reorder-list-page'
import {
  dragCamera,
  type MapCamera,
  type MapSize,
  type MapSpot,
} from './places-map-camera'

interface MapTouch {
  mapRef: RefObject<ComponentRef<typeof View> | null>
  size: MapSize
  hold: () => MapCamera
  moveTo: (camera: MapCamera) => void
  settle: () => void
  glideBy: (way: MapSpot, milliseconds?: number) => void
  zoomBy: (steps: number, spot?: MapSpot) => void
  readZoomed: (from: MapCamera, steps: number, spot: MapSpot) => MapCamera
  onTap: () => void
  // Whether the finger scrolls the page around the map instead.
  isPageFinger: RefObject<boolean>
  onPageFinger: () => void
  onLiftedChange: LiftedAnswer
}

// The point between the fingers on the page, and how far they are apart. One
// finger is not apart from anything, so that is 0.
interface Fingers extends MapSpot {
  spread: number
}

interface Drag {
  camera: MapCamera
  from: Fingers
  hasMoved: boolean
}

interface Swing {
  at: number
  right: number
  down: number
  // Points in a millisecond.
  speedRight: number
  speedDown: number
}

// A finger is never quite still, so a press on a pin may move this much.
const DRAG_START = 6

const DOUBLE_TAP_MILLISECONDS = 280
const DOUBLE_TAP_SLOP = 24

// A finger that rested before it let go doesn't throw the map.
const REST_MILLISECONDS = 60
const GLIDE_MILLISECONDS = 620
const GLIDE_REACH = 210

// One finger drags, two fingers zoom around the point between them, and a second
// tap zooms in there.
export function usePlacesMapTouch({
  mapRef,
  size,
  hold,
  moveTo,
  settle,
  glideBy,
  zoomBy,
  readZoomed,
  onTap,
  isPageFinger,
  onPageFinger,
  onLiftedChange,
}: MapTouch) {
  const corner = useRef({ left: 0, top: 0 })
  const landing = useRef<MapSpot>({ right: 0, down: 0 })
  const drag = useRef<Drag | null>(null)
  const swing = useRef<Swing | null>(null)
  const lastTap = useRef<Swing | null>(null)
  const wasJustDragged = useRef(false)
  const changeLifted = useLiftedChange(onLiftedChange)

  // A browser presses a pin after a drag that began on it, right after the
  // finger is up.
  function ignoreNextPress() {
    wasJustDragged.current = true

    setTimeout(function allowPresses() {
      wasJustDragged.current = false
    }, 0)
  }

  function readFingers(event: GestureResponderEvent): Fingers {
    const { touches, pageX, pageY } = event.nativeEvent
    const [first = { pageX, pageY }, second = first] = touches

    return {
      right: (first.pageX + second.pageX) / 2,
      down: (first.pageY + second.pageY) / 2,
      spread: Math.hypot(
        first.pageX - second.pageX,
        first.pageY - second.pageY,
      ),
    }
  }

  // The same place, counted from the middle of the map.
  function readSpotOnMap({ right, down }: MapSpot): MapSpot {
    const { left, top } = corner.current
    const downOnScreen = readFingerOnScreen(mapRef.current, down)

    return {
      right: right - left - size.width / 2,
      down: downOnScreen - top - size.height / 2,
    }
  }

  // Runs for every touch, also for one that lands on a pin.
  function rememberLanding(event: GestureResponderEvent) {
    mapRef.current?.measureInWindow(function rememberCorner(left, top) {
      corner.current = { left, top }
    })
    landing.current = {
      right: event.nativeEvent.pageX,
      down: event.nativeEvent.pageY,
    }

    return false
  }

  function takesFinger() {
    return true
  }

  // Takes the finger away from a pin once it drags.
  function isDrag(event: GestureResponderEvent) {
    const { touches, pageX, pageY } = event.nativeEvent
    const way = Math.hypot(
      pageX - landing.current.right,
      pageY - landing.current.down,
    )

    return touches.length > 1 || way > DRAG_START
  }

  function startDrag(event: GestureResponderEvent) {
    drag.current = {
      camera: hold(),
      from: readFingers(event),
      hasMoved: isDrag(event),
    }
    swing.current = null

    if (isPageFinger.current == false) {
      changeLifted(true)
    }

    // Tells Android that the page around the map may not take the finger.
    return true
  }

  function followDrag(event: GestureResponderEvent) {
    const start = drag.current

    if (start == null) {
      return
    }

    const fingers = readFingers(event)
    const isPinch = fingers.spread > 0
    const wasPinch = start.from.spread > 0

    // A second finger came or went, so the drag starts again from here.
    if (isPinch != wasPinch) {
      drag.current = { camera: hold(), from: fingers, hasMoved: true }
      swing.current = null
      return
    }

    if (start.hasMoved == false && isDrag(event) == false) {
      return
    }

    // New places may have moved the map under a finger that rested.
    if (start.hasMoved == false) {
      start.camera = hold()
      start.hasMoved = true
    }

    if (isPageFinger.current) {
      onPageFinger()
      return
    }

    swing.current = readSwing(swing.current, fingers, event.timeStamp)
    let { camera } = start

    if (isPinch) {
      const steps = Math.log2(fingers.spread / start.from.spread)

      camera = readZoomed(camera, steps, readSpotOnMap(start.from))
    }

    const way = {
      right: fingers.right - start.from.right,
      down: fingers.down - start.from.down,
    }

    moveTo(dragCamera(camera, way))
  }

  function letGo(event: GestureResponderEvent) {
    const start = drag.current
    const lastSwing = swing.current

    drag.current = null
    changeLifted(false)

    if (start == null) {
      return
    }

    if (start.hasMoved == false) {
      settle()
      countTap(start.from, event.timeStamp)
      return
    }

    ignoreNextPress()

    const isThrown =
      lastSwing != null &&
      start.from.spread == 0 &&
      event.timeStamp - lastSwing.at < REST_MILLISECONDS

    if (isThrown) {
      const way = {
        right: lastSwing.speedRight * GLIDE_REACH,
        down: lastSwing.speedDown * GLIDE_REACH,
      }

      glideBy(way, GLIDE_MILLISECONDS)
      return
    }

    settle()
  }

  function countTap(spot: MapSpot, at: number) {
    const before = lastTap.current
    const isSecondTap =
      before != null &&
      at - before.at < DOUBLE_TAP_MILLISECONDS &&
      Math.hypot(before.right - spot.right, before.down - spot.down) <
        DOUBLE_TAP_SLOP

    if (isSecondTap) {
      lastTap.current = null
      zoomBy(1, readSpotOnMap(spot))
      return
    }

    lastTap.current = { ...spot, at, speedRight: 0, speedDown: 0 }
    onTap()
  }

  function stopDrag() {
    drag.current = null
    changeLifted(false)
    settle()
  }

  function keepFinger() {
    return false
  }

  return {
    wasJustDragged,
    answers: {
      onStartShouldSetResponderCapture: rememberLanding,
      onStartShouldSetResponder: takesFinger,
      onMoveShouldSetResponderCapture: isDrag,
      onResponderGrant: startDrag,
      onResponderMove: followDrag,
      onResponderRelease: letGo,
      onResponderTerminate: stopDrag,
      onResponderTerminationRequest: keepFinger,
    },
  }
}

function readSwing(
  before: Swing | null,
  { right, down }: MapSpot,
  at: number,
): Swing {
  if (before == null) {
    return { at, right, down, speedRight: 0, speedDown: 0 }
  }

  const milliseconds = Math.max(at - before.at, 1)

  return {
    at,
    right,
    down,
    speedRight: (right - before.right) / milliseconds,
    speedDown: (down - before.down) / milliseconds,
  }
}

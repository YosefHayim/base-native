// What a finger does to the picture of the image viewer: drag, pinch and tap.
import {
  Animated,
  type GestureResponderEvent,
  PanResponder,
  type PanResponderGestureState,
} from 'react-native'

import { keepBetween } from '../../device/keep-between'
import { canUseNativeDriver } from '../../device/native-driver'

export type PictureStep = 'earlier' | 'later'

export interface PictureShift {
  across: number
  down: number
}

export interface WellSize {
  width: number
  height: number
}

interface TouchPoint {
  across: number
  down: number
}

export interface DragStart {
  across: number
  down: number
  zoom: number
  shiftAcross: number
  shiftDown: number
  span: number | null
  hadPinch: boolean
}

export interface PictureMotion {
  across: Animated.Value
  down: Animated.Value
  zoom: Animated.Value
}

export type ZoomApplier = (
  nextZoom: number,
  nextShift: PictureShift,
  shouldAnimate: boolean,
) => void

export type PlaceChanger = (nextPlace: number) => void

interface PictureDragKit {
  placeRef: { current: number }
  countRef: { current: number }
  zoomRef: { current: number }
  shiftRef: { current: PictureShift }
  wellRef: { current: WellSize }
  isDraggingRef: { current: boolean }
  lastTapAtRef: { current: number }
  dragStartRef: { current: DragStart | null }
  changePlaceRef: { current: PlaceChanger }
  applyZoomRef: { current: ZoomApplier }
  timeScale: number
  motion: PictureMotion
}

export const MIN_ZOOM = 1
export const MAX_ZOOM = 3
export const REST_SHIFT: PictureShift = { across: 0, down: 0 }
export const SNAP_MILLISECONDS = 180
const SWIPE_THRESHOLD = 48
const TAP_SLOP = 8
const DOUBLE_TAP_MILLISECONDS = 280

export function stepPicturePlace(
  place: number,
  pictureCount: number,
  step: PictureStep,
): number {
  if (pictureCount <= 0) {
    return 0
  }

  const currentPlace = clampPicturePlace(place, pictureCount)

  switch (step) {
    case 'earlier':
      return clampPicturePlace(currentPlace - 1, pictureCount)

    case 'later':
      return clampPicturePlace(currentPlace + 1, pictureCount)
  }
}

export function clampPicturePlace(place: number, pictureCount: number): number {
  if (pictureCount <= 0) {
    return 0
  }

  if (Number.isFinite(place) == false) {
    return 0
  }

  const wholePlace = Math.trunc(place)

  return keepBetween(wholePlace, 0, pictureCount - 1)
}

export function clampPictureZoom(zoom: number): number {
  if (Number.isFinite(zoom) == false) {
    return MIN_ZOOM
  }

  return keepBetween(zoom, MIN_ZOOM, MAX_ZOOM)
}

export function clampPictureShift(
  across: number,
  down: number,
  zoom: number,
  wellWidth: number,
  wellHeight: number,
): PictureShift {
  const extra = zoom - MIN_ZOOM

  if (extra <= 0) {
    return REST_SHIFT
  }

  const acrossLimit = (extra * wellWidth) / 2
  const downLimit = (extra * wellHeight) / 2

  return {
    across: keepBetween(across, -acrossLimit, acrossLimit),
    down: keepBetween(down, -downLimit, downLimit),
  }
}

function readDoubleTapZoom(zoom: number): number {
  if (zoom <= MIN_ZOOM) {
    return 2
  }

  return MIN_ZOOM
}

// A left drag moves to the later picture.
// A right drag moves to the earlier one.
function readSwipeStep(across: number): PictureStep | null {
  if (across <= -SWIPE_THRESHOLD) {
    return 'later'
  }

  if (across >= SWIPE_THRESHOLD) {
    return 'earlier'
  }

  return null
}

function readTouchPoint(touch: { pageX: number; pageY: number }): TouchPoint {
  return {
    across: touch.pageX,
    down: touch.pageY,
  }
}

function readFirstTouch(event: GestureResponderEvent): TouchPoint | null {
  const touch = event.nativeEvent.touches[0]

  if (touch == null) {
    return null
  }

  return readTouchPoint(touch)
}

function readSecondTouch(event: GestureResponderEvent): TouchPoint | null {
  const touch = event.nativeEvent.touches[1]

  if (touch == null) {
    return null
  }

  return readTouchPoint(touch)
}

function readStartSpan(
  first: TouchPoint,
  second: TouchPoint | null,
): number | null {
  if (second == null) {
    return null
  }

  return readTouchSpan(first, second)
}

function readPinchSpan(
  start: DragStart,
  first: TouchPoint,
  second: TouchPoint,
  zoom: number,
): number {
  const currentSpan = start.span

  if (currentSpan == null) {
    const span = readTouchSpan(first, second)

    start.span = span
    start.zoom = zoom

    return span
  }

  return currentSpan
}

// Distance between the two fingers.
function readTouchSpan(first: TouchPoint, second: TouchPoint): number {
  const across = second.across - first.across
  const down = second.down - first.down

  return Math.hypot(across, down)
}

function readPinchZoom(
  startZoom: number,
  startSpan: number,
  nextSpan: number,
): number {
  if (startSpan == 0) {
    return startZoom
  }

  return clampPictureZoom((startZoom * nextSpan) / startSpan)
}

function readDragAcross(
  event: GestureResponderEvent,
  gesture: PanResponderGestureState,
  start: DragStart,
): number {
  const first = readFirstTouch(event)

  if (first == null) {
    return gesture.dx
  }

  return first.across - start.across
}

function readDragDown(
  event: GestureResponderEvent,
  gesture: PanResponderGestureState,
  start: DragStart,
): number {
  const first = readFirstTouch(event)

  if (first == null) {
    return gesture.dy
  }

  return first.down - start.down
}

function stopMotion(motion: Animated.Value) {
  motion.stopAnimation()
}

function snapShift(kit: PictureDragKit, shouldAnimate: boolean) {
  kit.shiftRef.current = REST_SHIFT

  if (shouldAnimate == false) {
    kit.motion.across.setValue(0)
    kit.motion.down.setValue(0)
    return
  }

  const driver = canUseNativeDriver()
  const snapMilliseconds = SNAP_MILLISECONDS * kit.timeScale

  Animated.parallel([
    Animated.timing(kit.motion.across, {
      toValue: 0,
      duration: snapMilliseconds,
      useNativeDriver: driver,
    }),
    Animated.timing(kit.motion.down, {
      toValue: 0,
      duration: snapMilliseconds,
      useNativeDriver: driver,
    }),
  ]).start()
}

function beginPictureDrag(kit: PictureDragKit, event: GestureResponderEvent) {
  const first = readFirstTouch(event)

  if (first == null) {
    return
  }

  stopMotion(kit.motion.across)
  stopMotion(kit.motion.down)
  stopMotion(kit.motion.zoom)
  kit.motion.zoom.setValue(kit.zoomRef.current)
  kit.motion.across.setValue(kit.shiftRef.current.across)
  kit.motion.down.setValue(kit.shiftRef.current.down)

  const second = readSecondTouch(event)
  const span = readStartSpan(first, second)

  kit.isDraggingRef.current = true
  kit.dragStartRef.current = {
    across: first.across,
    down: first.down,
    zoom: kit.zoomRef.current,
    shiftAcross: kit.shiftRef.current.across,
    shiftDown: kit.shiftRef.current.down,
    span,
    hadPinch: second != null,
  }
}

function movePictureDrag(kit: PictureDragKit, event: GestureResponderEvent) {
  const start = kit.dragStartRef.current

  if (start == null) {
    return
  }

  const first = readFirstTouch(event)

  if (first == null) {
    return
  }

  const second = readSecondTouch(event)

  if (second != null) {
    start.hadPinch = true

    const span = readPinchSpan(start, first, second, kit.zoomRef.current)
    const nextZoom = readPinchZoom(
      start.zoom,
      span,
      readTouchSpan(first, second),
    )

    kit.zoomRef.current = nextZoom
    kit.motion.zoom.setValue(nextZoom)
    return
  }

  const across = first.across - start.across
  const down = first.down - start.down

  if (kit.zoomRef.current <= MIN_ZOOM) {
    kit.motion.across.setValue(across)
    kit.motion.down.setValue(0)
    return
  }

  const nextShift = clampPictureShift(
    start.shiftAcross + across,
    start.shiftDown + down,
    kit.zoomRef.current,
    kit.wellRef.current.width,
    kit.wellRef.current.height,
  )

  kit.shiftRef.current = nextShift
  kit.motion.across.setValue(nextShift.across)
  kit.motion.down.setValue(nextShift.down)
}

function endPictureDrag(
  kit: PictureDragKit,
  event: GestureResponderEvent,
  gesture: PanResponderGestureState,
) {
  const start = kit.dragStartRef.current

  kit.dragStartRef.current = null
  kit.isDraggingRef.current = false

  if (start == null) {
    return
  }

  if (start.hadPinch) {
    const nextShift = clampPictureShift(
      kit.shiftRef.current.across,
      kit.shiftRef.current.down,
      kit.zoomRef.current,
      kit.wellRef.current.width,
      kit.wellRef.current.height,
    )

    kit.applyZoomRef.current(kit.zoomRef.current, nextShift, false)
    return
  }

  if (kit.zoomRef.current > MIN_ZOOM) {
    kit.applyZoomRef.current(kit.zoomRef.current, kit.shiftRef.current, false)
    return
  }

  const across = readDragAcross(event, gesture, start)
  const down = readDragDown(event, gesture, start)
  const step = readSwipeStep(across)
  const isTap = Math.abs(across) < TAP_SLOP && Math.abs(down) < TAP_SLOP

  if (isTap) {
    const now = Date.now()
    const elapsed = now - kit.lastTapAtRef.current

    kit.lastTapAtRef.current = now

    const isDouble = elapsed > 0 && elapsed <= DOUBLE_TAP_MILLISECONDS

    if (isDouble == false) {
      snapShift(kit, true)
      return
    }

    const nextZoom = readDoubleTapZoom(kit.zoomRef.current)

    kit.applyZoomRef.current(nextZoom, REST_SHIFT, true)
    return
  }

  if (step == null) {
    snapShift(kit, true)
    return
  }

  const nextPlace = stepPicturePlace(
    kit.placeRef.current,
    kit.countRef.current,
    step,
  )

  if (nextPlace == kit.placeRef.current) {
    snapShift(kit, true)
    return
  }

  snapShift(kit, false)
  kit.changePlaceRef.current(nextPlace)
}

function claimPictureDrag() {
  return true
}

function keepPictureDrag() {
  return false
}

export function createPicturePan(kit: PictureDragKit) {
  function grantPictureDrag(event: GestureResponderEvent) {
    beginPictureDrag(kit, event)
  }

  function followPictureDrag(event: GestureResponderEvent) {
    movePictureDrag(kit, event)
  }

  function releasePictureDrag(
    event: GestureResponderEvent,
    gesture: PanResponderGestureState,
  ) {
    endPictureDrag(kit, event, gesture)
  }

  return PanResponder.create({
    onStartShouldSetPanResponder: claimPictureDrag,
    onMoveShouldSetPanResponder: claimPictureDrag,
    onPanResponderGrant: grantPictureDrag,
    onPanResponderMove: followPictureDrag,
    onPanResponderRelease: releasePictureDrag,
    onPanResponderTerminate: releasePictureDrag,
    onPanResponderTerminationRequest: keepPictureDrag,
  })
}

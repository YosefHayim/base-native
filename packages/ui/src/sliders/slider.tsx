import { useLayoutEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type AccessibilityValue,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  PanResponder,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { useRightToLeft } from '../hooks/use-right-to-left'
import {
  useMarkerStrength,
  useSelectionMotion,
} from '../hooks/use-selection-motion'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { useMarkerPose } from '../motion/moving-marker'
import {
  type MarkerGoal,
  readMarkerBox,
  readRestingGoal,
} from '../motion/moving-marker-shape'

type SliderOrientation = 'horizontal' | 'vertical'

// A slider with more than one thumb takes a name for each of them.
type SliderLabel = string | readonly string[]

interface ThumbScale {
  min: number
  max: number
  step: number
}

interface ThumbKeyPress extends ThumbScale {
  key: string
  thumb: number
  isRightToLeft: boolean
}

interface ThumbAction extends ThumbScale {
  action: string
  thumb: number
}

interface ThumbMove extends ThumbScale {
  thumb: number
  by: 1 | -1
}

interface SpokenThumb {
  thumb: number
  min: number
  max: number
  describeValue: ((value: number) => string) | undefined
}

interface SliderProps {
  label?: SliderLabel
  describeValue?: (value: number) => string
  value?: readonly number[]
  defaultValue?: readonly number[]
  onValueChange?: (nextThumbs: readonly number[]) => void
  min?: number
  max?: number
  step?: number
  orientation?: SliderOrientation
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SliderSession {
  isRightToLeft: boolean
  shownThumbs: readonly number[]
  min: number
  max: number
  step: number
  orientation: SliderOrientation
  disabled: boolean
  isControlled: boolean
  onValueChange: ((nextThumbs: readonly number[]) => void) | null
  writeHeldThumbs: (nextThumbs: readonly number[]) => void
}

interface SliderPointer {
  across: number
  down: number
}

interface TrackLayout {
  width: number
  height: number
}

interface ThumbPointer {
  along: number
  length: number
  min: number
  max: number
  step: number
  fromEnd: boolean
}

interface SlidingThumbProps extends ViewProps {
  isHeld: boolean
  orientation: SliderOrientation
  percent: number
  trackLength: number
}

interface SlidingRangeProps {
  endPercent: number
  isHeld: boolean
  orientation: SliderOrientation
  startPercent: number
  style: StyleProp<ViewStyle>
  trackLength: number
}

interface ThumbGoal {
  percent: number
  trackLength: number
  thumbSide: number
  isHeld: boolean
}

interface SlidingThumbPlace {
  box: ReturnType<typeof readMarkerBox>
  orientation: SliderOrientation
  thumbSide: number
}

interface ThumbDrag {
  isRightToLeft: boolean
  thumbs: readonly number[]
  min: number
  max: number
  step: number
  orientation: SliderOrientation
  trackLayout: TrackLayout
  pointer: SliderPointer
  thumbIndex: number | null
}

interface DraggedThumb {
  nextThumbs: readonly number[]
  thumbIndex: number
}

interface ThumbSpot {
  spotKey: string
  thumb: number
  percent: number
}

interface NearestThumb {
  index: number
  distance: number
}

export function Slider({
  label,
  describeValue,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  orientation = 'horizontal',
  disabled = false,
  style,
  entrance,
}: SliderProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const layoutRef = useRef<TrackLayout | null>(null)
  const draggedThumbIndex = useRef<number | null>(null)
  const session = useRef<SliderSession | null>(null)

  function createHeldThumbs(): readonly number[] {
    const passedDefault = defaultValue ?? null
    const startingThumbs = readSliderThumbs(null, passedDefault, min, max)

    return startingThumbs.slice()
  }

  const isRightToLeft = useRightToLeft()
  const selectionMotion = useSelectionMotion()
  // Stays unknown for the classic slider, whose thumb jumps under the finger.
  const [trackLength, setTrackLength] = useState<number | null>(null)
  const [heldThumbIndex, setHeldThumbIndex] = useState<number | null>(null)
  const [heldThumbs, setHeldThumbs] = useState(createHeldThumbs)
  const [pan, setPan] = useState<ReturnType<typeof PanResponder.create> | null>(
    null,
  )

  useLayoutEffect(function connectSliderPan() {
    function claimDrag() {
      const sliderSession = session.current

      const isMissingSession = sliderSession == null

      if (isMissingSession) {
        return false
      }

      const isDragBlocked = sliderSession.disabled

      if (isDragBlocked) {
        return false
      }

      return true
    }

    function applyThumbDrag(trackLayout: TrackLayout, pointer: SliderPointer) {
      const sliderSession = session.current

      const isMissingSession = sliderSession == null

      if (isMissingSession) {
        return
      }

      const isDragBlocked = sliderSession.disabled

      if (isDragBlocked) {
        return
      }

      const drag = {
        isRightToLeft: sliderSession.isRightToLeft,
        thumbs: sliderSession.shownThumbs,
        min: sliderSession.min,
        max: sliderSession.max,
        step: sliderSession.step,
        orientation: sliderSession.orientation,
        trackLayout,
        pointer,
        thumbIndex: draggedThumbIndex.current,
      }

      const dragged = readThumbDrag(drag)

      const isThereNoDrag = dragged == null

      if (isThereNoDrag) {
        return
      }

      draggedThumbIndex.current = dragged.thumbIndex
      setHeldThumbIndex(dragged.thumbIndex)
      publishThumbs(sliderSession, dragged.nextThumbs)
    }

    function placeThumb(pointer: SliderPointer) {
      const trackLayout = layoutRef.current

      const isMissingLayout = trackLayout == null

      if (isMissingLayout) {
        return
      }

      applyThumbDrag(trackLayout, pointer)
    }

    function placeThumbAtGrant(event: GestureResponderEvent) {
      draggedThumbIndex.current = null
      const pointer = readPointer(event)

      placeThumb(pointer)

      return true
    }

    function placeThumbAtMove(event: GestureResponderEvent) {
      const pointer = readPointer(event)

      placeThumb(pointer)

      return true
    }

    function keepThumbDrag() {
      return false
    }

    function letGoOfThumb() {
      setHeldThumbIndex(null)
    }

    setPan(
      PanResponder.create({
        onStartShouldSetPanResponder: claimDrag,
        onMoveShouldSetPanResponder: claimDrag,
        onPanResponderGrant: placeThumbAtGrant,
        onPanResponderMove: placeThumbAtMove,
        onPanResponderRelease: letGoOfThumb,
        onPanResponderTerminate: letGoOfThumb,
        onPanResponderTerminationRequest: keepThumbDrag,
      }),
    )
  }, [])

  const passedThumbs = value ?? null
  const shownThumbs = readShownThumbs(passedThumbs, heldThumbs)
  const changeThumbs = onValueChange ?? null
  const isControlled = passedThumbs != null

  useLayoutEffect(
    function rememberSliderSession() {
      session.current = {
        isRightToLeft,
        shownThumbs,
        min,
        max,
        step,
        orientation,
        disabled,
        isControlled,
        onValueChange: changeThumbs,
        writeHeldThumbs: setHeldThumbs,
      }
    },
    [
      changeThumbs,
      disabled,
      isControlled,
      isRightToLeft,
      max,
      min,
      orientation,
      shownThumbs,
      step,
    ],
  )

  function showThumb(spot: ThumbSpot, thumbPlace: number) {
    const thumbEdge = pickThumbEdge(orientation, looks)
    const thumbAlong = placeThumbAlong(spot.percent, orientation)

    function changeThumb(nextThumb: number) {
      if (disabled || nextThumb == spot.thumb || session.current == null) {
        return
      }

      const nextThumbs = replaceThumb(shownThumbs, thumbPlace, nextThumb)

      if (nextThumbs[thumbPlace] == spot.thumb) {
        return
      }

      publishThumbs(session.current, nextThumbs)
    }

    function handleKeyDown(event: KeyDownEvent) {
      const nextThumb = readThumbAfterKey({
        key: event.nativeEvent.key,
        thumb: spot.thumb,
        isRightToLeft,
        min,
        max,
        step,
      })

      if (nextThumb == null) {
        return
      }

      // These keys would also scroll the page.
      event.preventDefault()
      changeThumb(nextThumb)
    }

    function handleAccessibilityAction(event: AccessibilityActionEvent) {
      const nextThumb = readThumbAfterAction({
        action: event.nativeEvent.actionName,
        thumb: spot.thumb,
        min,
        max,
        step,
      })

      changeThumb(nextThumb)
    }

    const thumb = {
      accessibilityActions: ADJUST_ACTIONS,
      accessibilityLabel: readThumbName(label, thumbPlace),
      accessibilityRole: 'adjustable',
      accessibilityState: { disabled },
      accessibilityValue: describeThumb({
        thumb: spot.thumb,
        min,
        max,
        describeValue,
      }),
      accessible: true,
      onAccessibilityAction: handleAccessibilityAction,
      onKeyDown: handleKeyDown,
      pointerEvents: 'none',
      tabIndex: pickTabIndex(disabled),
      style: [looks.thumb, thumbEdge, thumbAlong],
    } satisfies ViewProps

    if (trackLength == null) {
      return <View key={spot.spotKey} {...thumb} />
    }

    // Another track length is a new place, not a way to travel.
    return (
      <SlidingThumb
        {...thumb}
        isHeld={thumbPlace == heldThumbIndex}
        key={`${spot.spotKey}-${trackLength}`}
        orientation={orientation}
        percent={spot.percent}
        trackLength={trackLength}
      />
    )
  }

  function rememberLayout(event: LayoutChangeEvent) {
    const trackLayout = {
      width: event.nativeEvent.layout.width,
      height: event.nativeEvent.layout.height,
    }

    layoutRef.current = trackLayout

    if (selectionMotion == 'liquid') {
      setTrackLength(readTrackLength(trackLayout, orientation))
    }
  }

  const chosenRootLook = pickRootLook(orientation, disabled, looks)
  const chosenTrackLook = pickTrackLook(orientation, looks)
  const chosenRangeDirection = pickRangeDirection(orientation, looks)

  const rangeStart = readRangeStartPercent(shownThumbs, min, max)
  const rangeEnd = readRangeEndPercent(shownThumbs, min, max)
  const rangePlace = placeRangeLook(rangeStart, rangeEnd, orientation)

  const thumbSpots = listThumbSpots(shownThumbs, min, max)
  const dragHandlers = readPanHandlers(pan)

  const rootLook = [chosenRootLook, style]
  const entranceLook = [looks.root, pickOrientationRoot(orientation, looks)]

  // Children ignore touches so the location stays on this root.
  return (
    <Entrance preset={entrance} style={entranceLook}>
      <View
        hitSlop={design.switchThumb / 2}
        {...dragHandlers}
        onLayout={rememberLayout}
        style={rootLook}
      >
        <View pointerEvents="none" style={[looks.track, chosenTrackLook]}>
          {trackLength == null && (
            <View style={[looks.range, chosenRangeDirection, rangePlace]} />
          )}

          {trackLength != null && (
            <SlidingRange
              endPercent={rangeEnd}
              isHeld={heldThumbIndex != null}
              key={trackLength}
              orientation={orientation}
              startPercent={rangeStart}
              style={[looks.range, chosenRangeDirection]}
              trackLength={trackLength}
            />
          )}
        </View>

        {thumbSpots.map(showThumb)}
      </View>
    </Entrance>
  )
}

function SlidingThumb({
  isHeld,
  orientation,
  percent,
  style,
  trackLength,
  ...thumb
}: SlidingThumbProps) {
  const design = useDesign()
  const strength = useMarkerStrength()
  const thumbSide = design.switchThumb
  const goal = readThumbGoal({ percent, trackLength, thumbSide, isHeld })
  const pose = useMarkerPose(goal)

  const box = readMarkerBox({ pose, thickness: thumbSide, strength })

  return (
    <View
      {...thumb}
      style={[
        style,
        writeThumbShadow(box.lift),
        placeSlidingThumb({ box, orientation, thumbSide }),
      ]}
    />
  )
}

// It ends in the middle of the thumbs, so it takes the very same way.
function SlidingRange({
  endPercent,
  isHeld,
  orientation,
  startPercent,
  style,
  trackLength,
}: SlidingRangeProps) {
  const design = useDesign()
  const track = { trackLength, thumbSide: design.switchThumb, isHeld }
  const startGoal = readThumbGoal({ ...track, percent: startPercent })
  const endGoal = readThumbGoal({ ...track, percent: endPercent })

  const startPose = useMarkerPose(startGoal)
  const endPose = useMarkerPose(endGoal)

  const start = (startPose.left.at + startPose.right.at) / 2
  const end = (endPose.left.at + endPose.right.at) / 2
  const length = Math.max(end - start, 0)

  if (orientation == 'vertical') {
    return <View style={[style, { bottom: start, height: length }]} />
  }

  return <View style={[style, { start, width: length }]} />
}

const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

const TRACK_THICKNESS = 6
const VERTICAL_TRACK_MIN_HEIGHT = 176
const FULL_STRETCH = '100%' as const
const CROSS_START = 0

const thumbBorderWidth = 1
const trackCornerRadius = TRACK_THICKNESS / 2
const trackGrow = 1

function describeLooks(design: Design) {
  const thumbHalf = design.switchThumb / 2

  const looks = StyleSheet.create({
    root: {
      position: 'relative',
    },
    rootHorizontal: {
      width: FULL_STRETCH,
      height: design.switchThumb,
      justifyContent: 'center',
    },
    rootVertical: {
      width: design.switchThumb,
      minHeight: VERTICAL_TRACK_MIN_HEIGHT,
      alignItems: 'center',
    },
    track: {
      position: 'relative',
      borderRadius: trackCornerRadius,
      backgroundColor: design.secondary,
      overflow: 'hidden',
    },
    trackHorizontal: {
      width: FULL_STRETCH,
      height: TRACK_THICKNESS,
    },
    trackVertical: {
      width: TRACK_THICKNESS,
      minHeight: VERTICAL_TRACK_MIN_HEIGHT,
      flexGrow: trackGrow,
    },
    range: {
      position: 'absolute',
      backgroundColor: design.primary,
    },
    rangeHorizontal: {
      top: CROSS_START,
      height: TRACK_THICKNESS,
    },
    rangeVertical: {
      left: CROSS_START,
      width: TRACK_THICKNESS,
    },
    thumb: {
      position: 'absolute',
      width: design.switchThumb,
      height: design.switchThumb,
      borderRadius: thumbHalf,
      backgroundColor: design.background,
      borderColor: design.chosenControl,
      borderWidth: thumbBorderWidth,
    },
    thumbHorizontal: {
      top: CROSS_START,
      marginStart: -thumbHalf,
    },
    thumbVertical: {
      left: CROSS_START,
      marginBottom: -thumbHalf,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function readSliderThumbs(
  value: readonly number[] | null,
  defaultValue: readonly number[] | null,
  min: number,
  max: number,
): readonly number[] {
  const isValuePassed = value != null

  if (isValuePassed) {
    return value
  }

  const isDefaultPassed = defaultValue != null

  if (isDefaultPassed) {
    return defaultValue
  }

  return [min, max]
}

export function clampThumb(
  candidate: number,
  min: number,
  max: number,
  step: number,
): number {
  const isBelowMin = candidate < min

  if (isBelowMin) {
    return min
  }

  // The maximum need not be on a step, so it never snaps away from itself.
  const isAtOrAboveMax = candidate >= max

  if (isAtOrAboveMax) {
    return max
  }

  const isStepFlat = step == 0

  if (isStepFlat) {
    return candidate
  }

  const stepsFromMin = Math.round((candidate - min) / step)
  const snapped = min + stepsFromMin * step

  const isSnappedAboveMax = snapped > max

  if (isSnappedAboveMax) {
    return max
  }

  // Adding up steps such as 0.1 leaves a tiny rest that the app would get.
  return Number(snapped.toFixed(10))
}

// The sideways arrows follow what is seen: from right to left the value grows
// to the left.
export function readThumbAfterKey({
  key,
  thumb,
  isRightToLeft,
  ...scale
}: ThumbKeyPress): number | null {
  let keyThatAdds = 'ArrowRight'
  let keyThatTakes = 'ArrowLeft'

  if (isRightToLeft) {
    keyThatAdds = 'ArrowLeft'
    keyThatTakes = 'ArrowRight'
  }

  switch (key) {
    case 'ArrowUp':
    case keyThatAdds:
      return moveThumb({ ...scale, thumb, by: 1 })

    case 'ArrowDown':
    case keyThatTakes:
      return moveThumb({ ...scale, thumb, by: -1 })

    case 'Home':
      return scale.min

    case 'End':
      return scale.max

    default:
      return null
  }
}

// What a screen reader on a phone asks for with a swipe up or down.
export function readThumbAfterAction({
  action,
  ...thumbMove
}: ThumbAction): number {
  switch (action) {
    case 'increment':
      return moveThumb({ ...thumbMove, by: 1 })

    case 'decrement':
      return moveThumb({ ...thumbMove, by: -1 })

    default:
      return thumbMove.thumb
  }
}

function moveThumb({ thumb, by, min, max, step }: ThumbMove): number {
  // A slider without steps still needs a small move.
  if (step == 0) {
    const hundredth = (max - min) / 100

    return clampThumb(thumb + by * hundredth, min, max, step)
  }

  // The rest of a small step such as 0.1 must not count as part of a step.
  const stepsFromMin = Number(((thumb - min) / step).toFixed(6))

  // From a number between two steps, such as a maximum, this is the nearest one.
  let nextSteps = Math.floor(stepsFromMin) + 1

  if (by == -1) {
    nextSteps = Math.ceil(stepsFromMin) - 1
  }

  return clampThumb(min + nextSteps * step, min, max, step)
}

function readThumbName(
  label: SliderLabel | undefined,
  thumbPlace: number,
): string | undefined {
  if (label == null || typeof label == 'string') {
    return label
  }

  return label[thumbPlace]
}

// A phone takes only whole numbers here, so a fraction is said as words.
function describeThumb({
  thumb,
  min,
  max,
  describeValue,
}: SpokenThumb): AccessibilityValue {
  const text = describeValue?.(thumb)

  if (Platform.OS == 'web') {
    return { min, max, now: thumb, text }
  }

  if (text != null) {
    return { text }
  }

  const isWhole = [thumb, min, max].every(Number.isInteger)

  if (isWhole) {
    return { min, max, now: thumb }
  }

  return { text: String(Number(thumb.toFixed(4))) }
}

function pickTabIndex(disabled: boolean) {
  if (disabled) {
    return -1
  }

  return 0
}

function readThumbGoal({
  percent,
  trackLength,
  thumbSide,
  isHeld,
}: ThumbGoal): MarkerGoal {
  const center = (percent / RANGE_END_PERCENT) * trackLength

  return readRestingGoal(
    { left: center - thumbSide / 2, width: thumbSide },
    isHeld,
  )
}

function placeSlidingThumb({
  box,
  orientation,
  thumbSide,
}: SlidingThumbPlace): ViewStyle {
  const across = (thumbSide - box.height) / 2
  const borderRadius = box.height / 2

  if (orientation == 'vertical') {
    return {
      bottom: box.left,
      left: across,
      width: box.height,
      height: box.width,
      marginBottom: 0,
      borderRadius,
    }
  }

  return {
    start: box.left,
    top: across,
    width: box.width,
    height: box.height,
    marginStart: 0,
    borderRadius,
  }
}

function writeThumbShadow(lift: number): ViewStyle | null {
  if (lift == 0) {
    return null
  }

  const down = lift * 3
  const blur = lift * 10
  const strength = lift * 0.18

  return { boxShadow: `0 ${down}px ${blur}px rgba(0, 0, 0, ${strength})` }
}

// The minimum sits at the bottom of a vertical slider, and where reading starts
// on a horizontal one.
export function isCountedFromEnd(
  orientation: SliderOrientation,
  isRightToLeft: boolean,
): boolean {
  if (orientation == 'vertical') {
    return true
  }

  return isRightToLeft
}

function readPercentLabel(percent: number): `${number}%` {
  return `${percent}%`
}

function readThumbPercent(thumb: number, min: number, max: number): number {
  const span = max - min

  const isSpanEmpty = span == 0

  if (isSpanEmpty) {
    return RANGE_START_PERCENT
  }

  const unclampedPercent = ((thumb - min) / span) * RANGE_END_PERCENT

  const isBelowStart = unclampedPercent < RANGE_START_PERCENT

  if (isBelowStart) {
    return RANGE_START_PERCENT
  }

  const isAboveEnd = unclampedPercent > RANGE_END_PERCENT

  if (isAboveEnd) {
    return RANGE_END_PERCENT
  }

  return unclampedPercent
}

function readRangeStartPercent(
  thumbs: readonly number[],
  min: number,
  max: number,
): number {
  const hasFewerThanTwo = thumbs.length < 2

  if (hasFewerThanTwo) {
    return RANGE_START_PERCENT
  }

  const lowest = Math.min(...thumbs)

  return readThumbPercent(lowest, min, max)
}

function readRangeEndPercent(
  thumbs: readonly number[],
  min: number,
  max: number,
): number {
  const isThereNoThumb = thumbs.length == 0

  if (isThereNoThumb) {
    return RANGE_START_PERCENT
  }

  const highest = Math.max(...thumbs)

  return readThumbPercent(highest, min, max)
}

function readTrackLength(
  trackLayout: TrackLayout,
  orientation: SliderOrientation,
): number {
  switch (orientation) {
    case 'horizontal':
      return trackLayout.width

    case 'vertical':
      return trackLayout.height
  }
}

function readPointerAlong(
  pointer: SliderPointer,
  orientation: SliderOrientation,
): number {
  switch (orientation) {
    case 'horizontal':
      return pointer.across

    case 'vertical':
      return pointer.down
  }
}

function readCandidate(pointer: ThumbPointer): number {
  const ratio = pointer.along / pointer.length
  const span = pointer.max - pointer.min

  const isFromEnd = pointer.fromEnd

  if (isFromEnd) {
    const fullRatio = 1
    const ratioFromEnd = fullRatio - ratio

    return pointer.min + ratioFromEnd * span
  }

  return pointer.min + ratio * span
}

function readThumbFromPointer(pointer: ThumbPointer): number {
  const candidate = readCandidate(pointer)

  return clampThumb(candidate, pointer.min, pointer.max, pointer.step)
}

// Null while the finger rests on two thumbs: only its way tells which is meant.
function readDraggedIndex(
  thumbs: readonly number[],
  thumbIndex: number | null,
  nextThumb: number,
): number | null {
  const isAlreadyDragging = thumbIndex != null

  if (isAlreadyDragging) {
    return thumbIndex
  }

  const nearestIndex = findNearestThumbIndex(thumbs, nextThumb)
  const nearestThumb = thumbs[nearestIndex] ?? nextThumb
  const lastIndexOnSpot = thumbs.lastIndexOf(nearestThumb)

  if (nextThumb > nearestThumb) {
    return lastIndexOnSpot
  }

  if (nextThumb == nearestThumb && lastIndexOnSpot != nearestIndex) {
    return null
  }

  return nearestIndex
}

function findNearestThumbIndex(
  thumbs: readonly number[],
  nextThumb: number,
): number {
  const firstThumb = thumbs[0]

  const isThereNoThumb = firstThumb == null

  if (isThereNoThumb) {
    return 0
  }

  function pickCloser(
    nearest: NearestThumb,
    thumb: number,
    thumbPlace: number,
  ): NearestThumb {
    const distance = Math.abs(thumb - nextThumb)

    const isCloser = distance < nearest.distance

    if (isCloser) {
      return { index: thumbPlace, distance }
    }

    return nearest
  }

  const startNearest = {
    index: 0,
    distance: Math.abs(firstThumb - nextThumb),
  }
  const nearest = thumbs.reduce(pickCloser, startNearest)

  return nearest.index
}

// A thumb stops at its neighbours, so the lowest value stays the lowest.
export function replaceThumb(
  thumbs: readonly number[],
  thumbIndex: number,
  nextThumb: number,
): readonly number[] {
  const lowestAllowed = thumbs[thumbIndex - 1] ?? Number.NEGATIVE_INFINITY
  const highestAllowed = thumbs[thumbIndex + 1] ?? Number.POSITIVE_INFINITY
  const raisedThumb = Math.max(nextThumb, lowestAllowed)
  const keptThumb = Math.min(raisedThumb, highestAllowed)

  function swapDraggedThumb(thumb: number, thumbPlace: number) {
    const isDragged = thumbPlace == thumbIndex

    if (isDragged) {
      return keptThumb
    }

    return thumb
  }

  return thumbs.map(swapDraggedThumb)
}

export function readThumbDrag(drag: ThumbDrag): DraggedThumb | null {
  const isThereNoThumb = drag.thumbs.length == 0

  if (isThereNoThumb) {
    return null
  }

  const length = readTrackLength(drag.trackLayout, drag.orientation)

  const isLengthEmpty = length == 0

  if (isLengthEmpty) {
    return null
  }

  const along = readPointerAlong(drag.pointer, drag.orientation)

  const isFromEnd = isCountedFromEnd(drag.orientation, drag.isRightToLeft)
  const nextThumb = readThumbFromPointer({
    along,
    length,
    min: drag.min,
    max: drag.max,
    step: drag.step,
    fromEnd: isFromEnd,
  })

  const thumbIndex = readDraggedIndex(drag.thumbs, drag.thumbIndex, nextThumb)

  if (thumbIndex == null) {
    return null
  }

  const nextThumbs = replaceThumb(drag.thumbs, thumbIndex, nextThumb)

  return { nextThumbs, thumbIndex }
}

function listThumbSpots(
  thumbs: readonly number[],
  min: number,
  max: number,
): readonly ThumbSpot[] {
  function spotThumb(thumb: number, thumbPlace: number): ThumbSpot {
    const percent = readThumbPercent(thumb, min, max)

    return {
      spotKey: `thumb-${thumbPlace}`,
      thumb,
      percent,
    }
  }

  return thumbs.map(spotThumb)
}

function readPointer(event: GestureResponderEvent): SliderPointer {
  return {
    across: event.nativeEvent.locationX,
    down: event.nativeEvent.locationY,
  }
}

function readShownThumbs(
  passedThumbs: readonly number[] | null,
  heldThumbs: readonly number[],
): readonly number[] {
  const isControlled = passedThumbs != null

  if (isControlled) {
    return passedThumbs
  }

  return heldThumbs
}

function emitThumbs(
  sliderSession: SliderSession,
  nextThumbs: readonly number[],
) {
  const changeThumbs = sliderSession.onValueChange
  const isMissingChange = changeThumbs == null

  if (isMissingChange) {
    return
  }

  changeThumbs(nextThumbs)
}

function readPanHandlers(pan: ReturnType<typeof PanResponder.create> | null) {
  const isPanMissing = pan == null

  if (isPanMissing) {
    return {}
  }

  return pan.panHandlers
}

function publishThumbs(
  sliderSession: SliderSession,
  nextThumbs: readonly number[],
) {
  const isControlled = sliderSession.isControlled

  if (isControlled) {
    emitThumbs(sliderSession, nextThumbs)
    return
  }

  sliderSession.writeHeldThumbs(nextThumbs)
  emitThumbs(sliderSession, nextThumbs)
}

function pickOrientationRoot(
  orientation: SliderOrientation,
  looks: Looks,
): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return looks.rootHorizontal

    case 'vertical':
      return looks.rootVertical
  }
}

function pickRootLook(
  orientation: SliderOrientation,
  isDisabled: boolean,
  looks: Looks,
) {
  const orientationLook = pickOrientationRoot(orientation, looks)

  const isDragBlocked = isDisabled

  if (isDragBlocked) {
    return [looks.root, orientationLook, looks.disabled]
  }

  return [looks.root, orientationLook]
}

function pickTrackLook(
  orientation: SliderOrientation,
  looks: Looks,
): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return looks.trackHorizontal

    case 'vertical':
      return looks.trackVertical
  }
}

function pickRangeDirection(
  orientation: SliderOrientation,
  looks: Looks,
): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return looks.rangeHorizontal

    case 'vertical':
      return looks.rangeVertical
  }
}

function pickThumbEdge(
  orientation: SliderOrientation,
  looks: Looks,
): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return looks.thumbHorizontal

    case 'vertical':
      return looks.thumbVertical
  }
}

function placeThumbAlong(
  percent: number,
  orientation: SliderOrientation,
): ViewStyle {
  const along = readPercentLabel(percent)

  switch (orientation) {
    case 'horizontal':
      return { start: along }

    case 'vertical':
      return { bottom: along }
  }
}

function placeRangeLook(
  startPercent: number,
  endPercent: number,
  orientation: SliderOrientation,
): ViewStyle {
  const start = readPercentLabel(startPercent)
  const span = endPercent - startPercent
  const spanLabel = readPercentLabel(span)

  switch (orientation) {
    case 'horizontal':
      return { start, width: spanLabel }

    case 'vertical':
      return { bottom: start, height: spanLabel }
  }
}
const RANGE_START_PERCENT = 0
const RANGE_END_PERCENT = 100

prepareLooks(describeLooks)

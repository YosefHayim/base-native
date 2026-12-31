// The sums of a slider: which number a finger or a key asks for, and where
// that number lies on the track.
import { readPulledPast } from './slider-stretch-moves'

export type SliderOrientation = 'horizontal' | 'vertical'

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

export interface SliderPointer {
  across: number
  down: number
}

export interface TrackLayout {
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

export const RANGE_START_PERCENT = 0
export const RANGE_END_PERCENT = 100

export function readSliderThumbs(
  value: readonly number[] | null,
  defaultValue: readonly number[] | null,
  min: number,
  max: number,
): readonly number[] {
  if (value != null) {
    return value
  }

  if (defaultValue != null) {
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
  if (candidate < min) {
    return min
  }

  // The maximum need not be on a step, so it never snaps away from itself.
  if (candidate >= max) {
    return max
  }

  if (step == 0) {
    return candidate
  }

  const stepsFromMin = Math.round((candidate - min) / step)
  const snapped = min + stepsFromMin * step

  if (snapped > max) {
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

function readThumbPercent(thumb: number, min: number, max: number): number {
  const span = max - min

  if (span == 0) {
    return RANGE_START_PERCENT
  }

  const unclampedPercent = ((thumb - min) / span) * RANGE_END_PERCENT

  if (unclampedPercent < RANGE_START_PERCENT) {
    return RANGE_START_PERCENT
  }

  if (unclampedPercent > RANGE_END_PERCENT) {
    return RANGE_END_PERCENT
  }

  return unclampedPercent
}

export function readRangeStartPercent(
  thumbs: readonly number[],
  min: number,
  max: number,
): number {
  if (thumbs.length < 2) {
    return RANGE_START_PERCENT
  }

  const lowest = Math.min(...thumbs)

  return readThumbPercent(lowest, min, max)
}

export function readRangeEndPercent(
  thumbs: readonly number[],
  min: number,
  max: number,
): number {
  if (thumbs.length == 0) {
    return RANGE_START_PERCENT
  }

  const highest = Math.max(...thumbs)

  return readThumbPercent(highest, min, max)
}

export function readTrackLength(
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

  if (pointer.fromEnd) {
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

  if (firstThumb == null) {
    return 0
  }

  function pickCloser(
    nearest: NearestThumb,
    thumb: number,
    thumbPlace: number,
  ): NearestThumb {
    const distance = Math.abs(thumb - nextThumb)

    if (distance < nearest.distance) {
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

// Only the outer thumbs reach past an end. Thumbs in the middle push each
// other.
export function readDragPulledPast(
  drag: ThumbDrag,
  thumbIndex: number,
): number {
  const along = readPointerAlong(drag.pointer, drag.orientation)
  const length = readTrackLength(drag.trackLayout, drag.orientation)
  const fromEnd = isCountedFromEnd(drag.orientation, drag.isRightToLeft)
  const pulledPast = readPulledPast({ along, length, fromEnd })

  if (pulledPast < 0 && thumbIndex == 0) {
    return pulledPast
  }

  if (pulledPast > 0 && thumbIndex == drag.thumbs.length - 1) {
    return pulledPast
  }

  return 0
}

export function readThumbDrag(drag: ThumbDrag): DraggedThumb | null {
  if (drag.thumbs.length == 0) {
    return null
  }

  const length = readTrackLength(drag.trackLayout, drag.orientation)

  if (length == 0) {
    return null
  }

  const along = readPointerAlong(drag.pointer, drag.orientation)

  const nextThumb = readThumbFromPointer({
    along,
    length,
    min: drag.min,
    max: drag.max,
    step: drag.step,
    fromEnd: isCountedFromEnd(drag.orientation, drag.isRightToLeft),
  })

  const thumbIndex = readDraggedIndex(drag.thumbs, drag.thumbIndex, nextThumb)

  if (thumbIndex == null) {
    return null
  }

  const nextThumbs = replaceThumb(drag.thumbs, thumbIndex, nextThumb)

  return { nextThumbs, thumbIndex }
}

export function listThumbSpots(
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

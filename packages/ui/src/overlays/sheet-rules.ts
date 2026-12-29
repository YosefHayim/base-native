export type SheetSide = 'top' | 'right' | 'bottom' | 'left'

interface FingerPoint {
  pageX: number
  pageY: number
}

interface ScreenSize {
  width: number
  height: number
}

export interface DragTouch {
  // Grows while the finger moves toward the edge the sheet closes to.
  place: number
  milliseconds: number
}

interface DraggedDistance {
  startShare: number
  draggedAway: number
  screenLength: number
  highestStop: number
}

interface SheetRelease {
  share: number
  openingSpeed: number
  stops: readonly number[]
}

interface BodyInset {
  shownInset: number
  hasFooter: boolean
}

interface FocusedField {
  fieldTop: number
  fieldHeight: number
  bodyHeight: number
  scrolledBy: number
}

// Every size is a share of the screen: 0 is closed and 1 is the full screen.
export const CLOSED_SHARE = 0

const FLICK_PIXELS_PER_SECOND = 500
const FLICK_MILLISECONDS = 100
// The keyboard may push the sheet up to here, so its title stays below the
// status bar.
const HIGHEST_RAISED_SHARE = 0.9
const ROOM_UNDER_FIELD = 16

// Left is where reading starts, so in a right-to-left app it is on the right.
export function pickScreenEdge(
  side: SheetSide,
  isRightToLeft: boolean,
): SheetSide {
  if (isRightToLeft && side == 'left') {
    return 'right'
  }

  if (isRightToLeft && side == 'right') {
    return 'left'
  }

  return side
}

export function readPlaceTowardEdge(
  edge: SheetSide,
  { pageX, pageY }: FingerPoint,
): number {
  switch (edge) {
    case 'top':
      return -pageY

    case 'bottom':
      return pageY

    case 'left':
      return -pageX

    case 'right':
      return pageX
  }
}

export function pickLengthTowardEdge(
  edge: SheetSide,
  { width, height }: ScreenSize,
): number {
  if (edge == 'left' || edge == 'right') {
    return width
  }

  return height
}

// How much of the screen a sheet without stops takes. A built page is drawn
// before any size is known.
export function pickContentShare(
  cardLength: number,
  screenLength: number,
): number {
  if (screenLength == 0) {
    return CLOSED_SHARE
  }

  return cardLength / screenLength
}

// On Android the screen can already be shorter because of the keyboard. Then
// nothing is covered.
export function pickCoveredShare(
  screenHeight: number,
  keyboardTop: number | null,
): number {
  if (keyboardTop == null || keyboardTop >= screenHeight) {
    return 0
  }

  return (screenHeight - keyboardTop) / screenHeight
}

export function pickRaisedStop(stop: number, coveredShare: number): number {
  const highestShare = Math.max(stop, HIGHEST_RAISED_SHARE)

  return Math.min(stop + coveredShare, highestShare)
}

export function pickLowestHeight(
  lowestStop: number,
  coveredShare: number,
): number {
  const heightAboveKeyboard =
    pickRaisedStop(lowestStop, coveredShare) - coveredShare

  return Math.max(heightAboveKeyboard, 0)
}

// How tall a sheet without stops may grow with its content.
export function pickTallestHeight(coveredShare: number): number {
  return Math.max(HIGHEST_RAISED_SHARE - coveredShare, 0)
}

export function pickShownInset(
  bottomInset: number,
  isKeyboardUp: boolean,
): number {
  if (isKeyboardUp) {
    return 0
  }

  return bottomInset
}

export function pickBodyInset({ shownInset, hasFooter }: BodyInset): number {
  if (hasFooter) {
    return 0
  }

  return shownInset
}

export function pickFieldScroll({
  fieldTop,
  fieldHeight,
  bodyHeight,
  scrolledBy,
}: FocusedField): number {
  const lowestNeeded = fieldTop + fieldHeight + ROOM_UNDER_FIELD
  const lowestVisible = scrolledBy + bodyHeight

  if (lowestNeeded <= lowestVisible) {
    return scrolledBy
  }

  // A field taller than the body shows its top.
  return Math.min(lowestNeeded - bodyHeight, fieldTop)
}

export function pickDraggedShare({
  startShare,
  draggedAway,
  screenLength,
  highestStop,
}: DraggedDistance): number {
  const draggedShare = startShare - draggedAway / screenLength
  // The keyboard can hold the sheet above its highest stop.
  const highestShare = Math.max(highestStop, startShare)

  if (draggedShare > highestShare) {
    return highestShare
  }

  if (draggedShare < CLOSED_SHARE) {
    return CLOSED_SHARE
  }

  return draggedShare
}

// Only the last moment counts, so a finger that stops before it lets go is not
// a flick.
export function readOpeningSpeed(
  touches: readonly DragTouch[],
  releaseMilliseconds: number,
): number {
  const recentTouches = touches.filter(function isRecent(touch) {
    return releaseMilliseconds - touch.milliseconds <= FLICK_MILLISECONDS
  })
  const firstTouch = recentTouches.at(0)
  const lastTouch = recentTouches.at(-1)

  if (firstTouch == null || lastTouch == null) {
    return 0
  }

  const seconds = (lastTouch.milliseconds - firstTouch.milliseconds) / 1000

  if (seconds == 0) {
    return 0
  }

  return (firstTouch.place - lastTouch.place) / seconds
}

export function pickReleasedStop({
  share,
  openingSpeed,
  stops,
}: SheetRelease): number {
  const restingPlaces = [CLOSED_SHARE, ...stops]

  if (openingSpeed >= FLICK_PIXELS_PER_SECOND) {
    return pickHigherStop(share, stops)
  }

  if (openingSpeed <= -FLICK_PIXELS_PER_SECOND) {
    return pickLowerStop(share, restingPlaces)
  }

  return pickNearestStop(share, restingPlaces)
}

function pickNearestStop(share: number, stops: readonly number[]): number {
  let nearestStop = Math.min(...stops)

  for (const stop of stops) {
    if (Math.abs(stop - share) < Math.abs(nearestStop - share)) {
      nearestStop = stop
    }
  }

  return nearestStop
}

export function pickHigherStop(
  share: number,
  stops: readonly number[],
): number {
  const higherStops = stops.filter(function isHigher(stop) {
    return stop > share
  })

  if (higherStops.length == 0) {
    return Math.max(...stops)
  }

  return Math.min(...higherStops)
}

export function pickLowerStop(share: number, stops: readonly number[]): number {
  const lowerStops = stops.filter(function isLower(stop) {
    return stop < share
  })

  if (lowerStops.length == 0) {
    return Math.min(...stops)
  }

  return Math.max(...lowerStops)
}

export function pickPressedStop(
  shownStop: number,
  stops: readonly number[],
): number {
  if (shownStop >= Math.max(...stops)) {
    return Math.min(...stops)
  }

  return pickHigherStop(shownStop, stops)
}

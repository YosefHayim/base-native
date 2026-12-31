import { keepBetween } from '../../device/keep-between'

// How a horizontal ScrollView counts how far it is scrolled. Right to left, a
// browser starts at zero and counts below it, and a phone starts at the far
// end and counts down.
export type ScrollCount = 'up' | 'below-zero' | 'down-from-the-end'

export interface CarouselTrack {
  // From the start of a slide to the start of the next one.
  stepLength: number
  lastIndex: number
  scrollCount: ScrollCount
}

interface SlideRoom {
  // The room for all slides in view, in the direction they move.
  pageLength: number
  visibleCount: number
  slideGap: number
}

// A slide and its gap, in whole pixels of the screen. Android stops only at
// whole pixels, so with 352.5 every slide would rest a little further off.
export function readStepLength(
  { pageLength, visibleCount, slideGap }: SlideRoom,
  pixelsPerPoint: number,
): number {
  if (pageLength == 0) {
    return 0
  }

  const exactStep = (pageLength + slideGap) / visibleCount

  return Math.round(exactStep * pixelsPerPoint) / pixelsPerPoint
}

// How far a phone moves with each swipe.
export function readSnapInterval(stepLength: number): number | undefined {
  if (stepLength == 0) {
    return undefined
  }

  return stepLength + ROUNDING_ROOM
}

// Android cuts 1124.9999 pixels to 1124. This is too little to be seen.
const ROUNDING_ROOM = 0.001

export function pickScrollCount(
  isRightToLeft: boolean,
  isBrowser: boolean,
): ScrollCount {
  if (isRightToLeft == false) {
    return 'up'
  }

  if (isBrowser) {
    return 'below-zero'
  }

  return 'down-from-the-end'
}

export function readSlideOffset(
  slideIndex: number,
  { stepLength, lastIndex, scrollCount }: CarouselTrack,
): number {
  switch (scrollCount) {
    case 'up':
      return slideIndex * stepLength

    case 'below-zero':
      return -slideIndex * stepLength

    case 'down-from-the-end':
      return (lastIndex - slideIndex) * stepLength
  }
}

// The slide that is nearest to where the scrolling stands.
export function readSlideAt(offset: number, track: CarouselTrack): number {
  const { stepLength, lastIndex, scrollCount } = track

  if (stepLength == 0) {
    return 0
  }

  let steps = Math.round(offset / stepLength)

  if (scrollCount == 'below-zero') {
    steps = -steps
  }

  if (scrollCount == 'down-from-the-end') {
    steps = lastIndex - steps
  }

  return keepBetween(steps, 0, lastIndex)
}

// With two slides in view, the last one is never the first of the two.
export function readLastIndex(
  slideCount: number,
  visibleCount: number,
): number {
  return Math.max(slideCount - visibleCount, 0)
}

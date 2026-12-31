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

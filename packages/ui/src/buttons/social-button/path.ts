import { FULL_TURN } from '../../motion/angles'

interface OutlinePlace {
  share: number
  width: number
  height: number
}

interface Stretch {
  share: number
  from: number
  to: number
}

// Keeps the part after the whole turns: 1.25 and -0.75 are both 0.25.
export function wrapShare(share: number): number {
  return share - Math.floor(share)
}

// Starts and stops softly.
export function easeShare(share: number): number {
  return share * share * (3 - 2 * share)
}

// How far a stretch of the clock has passed: 0 before it, 1 after it.
export function measurePassed({ share, from, to }: Stretch): number {
  const passed = (share - from) / (to - from)

  return Math.min(1, Math.max(0, passed))
}

// Swings between 0 and 1. A whole number of turns ends where it began.
export function swing(share: number, turns: number): number {
  return (1 - Math.cos(share * turns * FULL_TURN)) / 2
}

// Walks clockwise around a rectangle at one speed, from the top left corner.
export function placeOnOutline({ share, width, height }: OutlinePlace) {
  const outline = 2 * (width + height)
  const walked = wrapShare(share) * outline

  if (walked <= width) {
    return { across: walked, down: 0 }
  }

  if (walked <= width + height) {
    return { across: width, down: walked - width }
  }

  if (walked <= 2 * width + height) {
    return { across: 2 * width + height - walked, down: height }
  }

  return { across: 0, down: outline - walked }
}

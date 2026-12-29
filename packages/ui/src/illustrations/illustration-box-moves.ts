import {
  type Moves,
  readJump,
  readShare,
  readSoftShare,
  readSwing,
  readVisit,
} from './illustration-motion'

const FALLS = { start: 2.2, end: 4.8 }
const DEPTH_INSIDE = 112
const NEXT_TAG_AT = 5.3

export const driftingTag: Moves = {
  moveX(seconds) {
    return readSwing(seconds, { ...FALLS, size: 15, swings: 1.5 })
  },
  moveY(seconds) {
    const hover = 1.6 * Math.sin((seconds / 3) * 2 * Math.PI)

    if (seconds < NEXT_TAG_AT) {
      const fall = readShare(seconds, FALLS)

      return hover + DEPTH_INSIDE * fall * (0.4 + 0.6 * fall)
    }

    const arrival = readSoftShare(seconds, { start: 5.9, end: 7.4 })

    return hover - 22 * (1 - arrival)
  },
  turn(seconds) {
    const hang = 3 * Math.sin((seconds / 4.5) * 2 * Math.PI)

    return hang + readSwing(seconds, { ...FALLS, size: -24, swings: 1.5 })
  },
  fade(seconds) {
    const isGone = readVisit(seconds, {
      leaves: { start: 4.6, end: 4.85 },
      returns: { start: 5.9, end: 6.9 },
    })

    return 1 - isGone
  },
}

// Air goes out past the flaps when the tag lands, on top of a slow breath.
function breathe(seconds: number, size: number) {
  const breath = size * Math.sin((seconds / 4.5) * 2 * Math.PI)
  const landing = { start: 4.8, end: 6.6, size: size * 2.6, swings: 2 }

  return 1 + breath + readSwing(seconds, landing)
}

export const breathingLongFlap: Moves = {
  stretch(seconds) {
    return breathe(seconds, 0.035)
  },
}

export const breathingShortFlap: Moves = {
  stretch(seconds) {
    return breathe(seconds, -0.03)
  },
}

const HOP = { start: 0.12, end: 0.58 }

export const hoppingBox: Moves = {
  moveY(seconds) {
    const hop = readJump(seconds, { ...HOP, height: 17 })
    const bounce = readJump(seconds, { start: 0.58, end: 0.78, height: 3 })

    return hop + bounce
  },
  stretch(seconds) {
    const crouch = readVisit(seconds, {
      leaves: { start: 0, end: 0.1 },
      returns: { start: 0.1, end: 0.2 },
    })

    const landing = { start: HOP.end, end: 1, size: -0.045, swings: 1 }

    return 1 - 0.05 * crouch + readSwing(seconds, landing)
  },
}

export const swingingFlap: Moves = {
  stretch(seconds) {
    const swing = { start: 0.12, end: 1.2, size: 0.26, swings: 2.5 }

    return 1 + readSwing(seconds, swing)
  },
}

export const fadingShadow: Moves = {
  fade(seconds) {
    return 1 + readJump(seconds, { ...HOP, height: 0.5 })
  },
}

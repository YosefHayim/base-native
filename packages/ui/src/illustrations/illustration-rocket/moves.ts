import {
  type Moves,
  readJump,
  readSwing,
  readVisit,
} from '../illustration/motion'

const FLIGHT = {
  leaves: { start: 2.6, end: 4.2 },
  returns: { start: 5.4, end: 7 },
}

export const flyingRocket: Moves = {
  moveX(seconds) {
    return readSwing(seconds, { start: 1.6, end: 3, size: 1.6, swings: 9 })
  },
  moveY(seconds) {
    const landing = { start: 7, end: 7.8, size: 1.6, swings: 1.5 }

    return -26 * readVisit(seconds, FLIGHT) + readSwing(seconds, landing)
  },
  turn(seconds) {
    return readSwing(seconds, { start: 3.6, end: 6.4, size: 2.4, swings: 1.5 })
  },
}

export const burningFlame: Moves = {
  fade(seconds) {
    return readVisit(seconds, {
      leaves: { start: 2.2, end: 2.7 },
      returns: { start: 6.6, end: 7 },
    })
  },
  stretch(seconds) {
    return 1 + 0.12 * Math.sin(seconds * 2 * Math.PI * 3)
  },
}

function readSmoke(seconds: number) {
  const lifting = readVisit(seconds, {
    leaves: { start: 1.8, end: 2.6 },
    returns: { start: 3.2, end: 4.4 },
  })

  const landing = readVisit(seconds, {
    leaves: { start: 6, end: 6.8 },
    returns: { start: 7.1, end: 8.3 },
  })

  return lifting + landing
}

export const leftSmoke: Moves = {
  moveX(seconds) {
    return -12 * readSmoke(seconds)
  },
  fade: readSmoke,
}

export const rightSmoke: Moves = {
  moveX(seconds) {
    return 12 * readSmoke(seconds)
  },
  fade: readSmoke,
}

export const nearingShade: Moves = {
  fade(seconds) {
    return 1 - 0.6 * readVisit(seconds, FLIGHT)
  },
}

const HOP = { start: 0.12, end: 0.62, height: 20 }

export const hoppingRocket: Moves = {
  moveY(seconds) {
    return readJump(seconds, HOP)
  },
  turn(seconds) {
    return readSwing(seconds, { start: 0.62, end: 1.2, size: 4, swings: 2 })
  },
}

// It wants to go, but it stays on the ground.
export const stuckRocket: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 7, swings: 5 })
  },
}

export const hoppingShade: Moves = {
  fade(seconds) {
    return 1 + readJump(seconds, HOP) / 40
  },
}

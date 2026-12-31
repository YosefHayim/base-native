import {
  type Moves,
  readJump,
  readShare,
  readSwing,
  readVisit,
} from '../illustration/motion'

// How much further down the van is after going one step to the right.
const SLOPE_OF_THE_ROAD = 0.284
const ROAD_OUT_OF_SIGHT = 58
const IS_OUT_OF_SIGHT_AT = 3

// It pulls away to the right, and comes in from the left on its next round.
function readPlaceOnTheRoad(seconds: number) {
  if (seconds < IS_OUT_OF_SIGHT_AT) {
    const leaving = readShare(seconds, { start: 1.5, end: 2.7 })

    return ROAD_OUT_OF_SIGHT * leaving * leaving
  }

  const stillToGo = 1 - readShare(seconds, { start: 3, end: 4.7 })

  return -ROAD_OUT_OF_SIGHT * stillToGo * stillToGo
}

export const drivingVan: Moves = {
  moveX: readPlaceOnTheRoad,
  moveY(seconds) {
    return SLOPE_OF_THE_ROAD * readPlaceOnTheRoad(seconds)
  },
  fade(seconds) {
    const leaves = readShare(seconds, { start: 2.3, end: 2.7 })
    const returns = readShare(seconds, { start: 3.05, end: 3.4 })

    return 1 - leaves + returns
  },
}

// It sits back when it pulls away, and dips its nose when it brakes.
export const leaningBody: Moves = {
  turn(seconds) {
    const pullsAway = readVisit(seconds, {
      leaves: { start: 1.4, end: 1.8 },
      returns: { start: 2.4, end: 2.9 },
    })

    const braking = readVisit(seconds, {
      leaves: { start: 3.7, end: 4.4 },
      returns: { start: 4.5, end: 4.8 },
    })

    const settling = { start: 4.7, end: 6, size: -1.4, swings: 2 }

    return 1.6 * braking - 1.8 * pullsAway + readSwing(seconds, settling)
  },
}

export const bumpedParcel: Moves = {
  moveY(seconds) {
    const start = readJump(seconds, { start: 1.6, end: 1.9, height: 4 })
    const stop = readJump(seconds, { start: 4.5, end: 4.9, height: 8 })

    return start + stop
  },
  turn(seconds) {
    return readSwing(seconds, { start: 4.5, end: 5.5, size: 5, swings: 1.5 })
  },
}

const PARCEL_FLIES = { start: 0.1, end: 0.68 }

export const thrownParcel: Moves = {
  moveY(seconds) {
    const bounce = readJump(seconds, { start: 0.68, end: 0.88, height: 3 })

    return bounce + readJump(seconds, { ...PARCEL_FLIES, height: 24 })
  },
  turn(seconds) {
    return readSwing(seconds, { ...PARCEL_FLIES, size: 14, swings: 1 })
  },
}

export const fadingParcelShade: Moves = {
  fade(seconds) {
    return 1 + readJump(seconds, { ...PARCEL_FLIES, height: 0.6 })
  },
}

// The van ducks to throw the parcel, and once more when it lands.
export const duckingBody: Moves = {
  stretch(seconds) {
    const throwing = readJump(seconds, { start: 0, end: 0.2, height: 0.04 })
    const landing = { start: 0.68, end: 1.2, size: -0.05, swings: 1.5 }

    return 1 + throwing + readSwing(seconds, landing)
  },
}

function stutter(seconds: number) {
  return readSwing(seconds, { start: 0, end: 1.2, size: 9, swings: 4 })
}

// It wants to leave and can't get away.
export const stutteringVan: Moves = {
  moveX: stutter,
  moveY(seconds) {
    return SLOPE_OF_THE_ROAD * stutter(seconds)
  },
}

export const wobblingParcel: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0.05, end: 1.2, size: -9, swings: 3 })
  },
}

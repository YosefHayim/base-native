import {
  type Moves,
  readShare,
  readSoftShare,
  readSwing,
  readVisit,
} from '../illustration/motion'

// The glass turns over while its sand lies still. Halfway it is drawn from the
// other side, so the light keeps coming from the upper left.
const TURNS_OVER = { start: 4, end: 5.2 }
const HALFWAY = 4.6

function readHalfTurn(seconds: number) {
  return 180 * readSoftShare(seconds, TURNS_OVER)
}

function readLift(seconds: number) {
  const lift = readVisit(seconds, {
    leaves: { start: 3.8, end: 4.5 },
    returns: { start: 4.7, end: 5.4 },
  })

  return -6 * lift
}

export const turningAwayGlass: Moves = {
  moveY: readLift,
  turn(seconds) {
    if (seconds > 7) {
      return 0
    }

    return readHalfTurn(seconds)
  },
  fade(seconds) {
    const leaves = readShare(seconds, { start: HALFWAY, end: HALFWAY + 0.04 })
    const returns = readShare(seconds, { start: 8, end: 8.04 })

    return 1 - leaves + returns
  },
}

export const turningBackGlass: Moves = {
  moveY: readLift,
  turn(seconds) {
    if (seconds < 3) {
      return 0
    }

    return readHalfTurn(seconds) - 180
  },
  fade(seconds) {
    const comes = readShare(seconds, { start: HALFWAY - 0.04, end: HALFWAY })
    const leaves = readShare(seconds, { start: 8.04, end: 8.08 })

    return comes - leaves
  },
}

// How much of the sand is below in the glass that turned back: it begins empty.
function readSandAfterTheTurn(seconds: number) {
  return 0.5 * readShare(seconds, { start: 5.8, end: 9 })
}

// The story begins with half of the sand below. This glass turns away with all
// of it below, and gets the sand of the other one while nobody sees it.
function readSandBeforeTheTurn(seconds: number) {
  const fallen = 0.5 + 0.5 * readShare(seconds, { start: 0, end: 3.2 })
  const unseen = readShare(seconds, { start: 5, end: 8 })

  return fallen * (1 - unseen) + readSandAfterTheTurn(seconds) * unseen
}

// The turned glass ends the story half full and has to turn back empty, so it
// empties at the start, while nobody sees it.
function readSandInTheTurnedGlass(seconds: number) {
  const leftFromLastRound = 0.5 - 0.5 * readShare(seconds, { start: 1, end: 3 })

  return leftFromLastRound + readSandAfterTheTurn(seconds)
}

// A cone that is half as high holds an eighth of the sand.
function readConeSize(sand: number) {
  return 0.001 + 0.999 * Math.cbrt(sand)
}

export const sinkingSand: Moves = {
  stretch(seconds) {
    return readConeSize(1 - readSandBeforeTheTurn(seconds))
  },
}

export const growingSand: Moves = {
  stretch(seconds) {
    return readConeSize(readSandBeforeTheTurn(seconds))
  },
}

export const sinkingTurnedSand: Moves = {
  stretch(seconds) {
    return readConeSize(1 - readSandInTheTurnedGlass(seconds))
  },
}

export const growingTurnedSand: Moves = {
  stretch(seconds) {
    return readConeSize(readSandInTheTurnedGlass(seconds))
  },
}

export const runningSand: Moves = {
  fade(seconds) {
    const stops = readShare(seconds, { start: 3, end: 3.2 })
    const starts = readShare(seconds, { start: 5.6, end: 5.8 })

    return 1 - stops + starts
  },
}

// Sand that is stuck needs a tap on the glass now and then.
export const tappedGlass: Moves = {
  turn(seconds) {
    const firstTap = { start: 2, end: 3.2, size: 3, swings: 3 }
    const secondTap = { start: 5.4, end: 6.6, size: 3, swings: 3 }

    return readSwing(seconds, firstTap) + readSwing(seconds, secondTap)
  },
}

function readRocking(seconds: number) {
  return readSwing(seconds, { start: 0, end: 1.2, size: 14, swings: 2.5 })
}

const HALF_FOOT = 34

// A glass that leans stands on the side of its foot, so its middle comes up.
export const rockingGlass: Moves = {
  moveY(seconds) {
    const leaning = (Math.abs(readRocking(seconds)) / 180) * Math.PI

    return -HALF_FOOT * Math.sin(leaning)
  },
  turn: readRocking,
}

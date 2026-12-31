import { type Moves, readSwing, readVisit } from '../illustration/motion'

// It turns to the other side to hear someone there, and comes back.
export const listeningHead: Moves = {
  turn(seconds) {
    const leansOver = readVisit(seconds, {
      leaves: { start: 1.4, end: 2.6 },
      returns: { start: 6, end: 7.2 },
    })

    const settlesThere = { start: 2.6, end: 3.6, size: 1.6, swings: 1.5 }
    const settlesHome = { start: 7.2, end: 8.2, size: -1.6, swings: 1.5 }

    return (
      20 * leansOver +
      readSwing(seconds, settlesThere) +
      readSwing(seconds, settlesHome)
    )
  },
}

// The grille lights up with a voice: louder, softer, and quiet again.
export const hearingGrille: Moves = {
  fade(seconds) {
    const isHeard = readVisit(seconds, {
      leaves: { start: 3.1, end: 3.6 },
      returns: { start: 5, end: 5.6 },
    })

    const wave = Math.sin((seconds - 3.1) * 5)

    return isHeard * (0.62 + 0.38 * wave)
  },
}

export const tappedHead: Moves = {
  turn(seconds) {
    return readSwing(seconds, { start: 0, end: 1.2, size: 15, swings: 2.5 })
  },
}

export const hearingTap: Moves = {
  fade(seconds) {
    return readVisit(seconds, {
      leaves: { start: 0, end: 0.12 },
      returns: { start: 0.4, end: 1 },
    })
  },
}

function readFlicker(seconds: number, start: number) {
  const firstTry = readVisit(seconds, {
    leaves: { start, end: start + 0.05 },
    returns: { start: start + 0.1, end: start + 0.2 },
  })

  const lastTry = readVisit(seconds, {
    leaves: { start: start + 0.3, end: start + 0.35 },
    returns: { start: start + 0.4, end: start + 0.65 },
  })

  return firstTry + 0.6 * lastTry
}

// It is broken: the light tries twice and goes out.
export const failingGrille: Moves = {
  fade(seconds) {
    return readFlicker(seconds, 3.1)
  },
}

export const failingTap: Moves = {
  fade(seconds) {
    return readFlicker(seconds, 0)
  },
}

const SAG = {
  leaves: { start: 3.8, end: 4.7 },
  returns: { start: 6, end: 7.4 },
}

const QUICK_SAG = {
  leaves: { start: 0.1, end: 0.45 },
  returns: { start: 0.65, end: 1.18 },
}

// Any lower, and the stem would look out over the joint.
const SAG_DEPTH = 3

// Then the head gives up, hangs for a moment, and slowly gets up again.
export const givingUpHead: Moves = {
  moveY(seconds) {
    return SAG_DEPTH * readVisit(seconds, SAG)
  },
  turn(seconds) {
    const tiredSway = { start: 4.5, end: 6.4, size: 4, swings: 1.5 }

    return -17 * readVisit(seconds, SAG) + readSwing(seconds, tiredSway)
  },
}

export const saggingHead: Moves = {
  moveY(seconds) {
    return SAG_DEPTH * readVisit(seconds, QUICK_SAG)
  },
  turn(seconds) {
    const tiredSway = { start: 0.4, end: 1.2, size: 4, swings: 1 }

    return -14 * readVisit(seconds, QUICK_SAG) + readSwing(seconds, tiredSway)
  },
}

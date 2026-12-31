import { keepBetween } from '../../device/keep-between'

// How far the card leans, from -1 to 1. Across is to the right, down is to the
// bottom, and 0 is flat.
export interface Lean {
  across: number
  down: number
}

// What the phone's sensor says, in degrees.
export interface PhoneAngle {
  across: number
  down: number
}

interface Place {
  x: number
  y: number
}

export interface CardBox {
  left: number
  top: number
  width: number
  height: number
}

interface PhoneMoment {
  angle: PhoneAngle
  restingAngle: PhoneAngle
}

// Turning the phone this far leans the card all the way.
const DEGREES_FOR_ALL = 22

// How much of the way the flat position follows with every reading.
const SETTLE_SHARE = 0.015

export const FLAT: Lean = { across: 0, down: 0 }

// The side under the finger goes down, like a plate on a pin.
export function readLeanAt(place: Place, box: CardBox): Lean {
  if (box.width == 0 || box.height == 0) {
    return FLAT
  }

  return {
    across: keepInside(((place.x - box.left) / box.width) * 2 - 1),
    down: keepInside(((place.y - box.top) / box.height) * 2 - 1),
  }
}

export function readPhoneLean({ angle, restingAngle }: PhoneMoment): Lean {
  const turnedAcross = turnShortWay(angle.across - restingAngle.across)
  const turnedDown = turnShortWay(angle.down - restingAngle.down)

  return {
    across: keepInside(turnedAcross / DEGREES_FOR_ALL),
    down: keepInside(turnedDown / DEGREES_FOR_ALL),
  }
}

// Nobody holds a phone flat. However it is held, after a few seconds the card
// takes that as flat.
export function settleRestingAngle({
  angle,
  restingAngle,
}: PhoneMoment): PhoneAngle {
  const wayAcross = turnShortWay(angle.across - restingAngle.across)
  const wayDown = turnShortWay(angle.down - restingAngle.down)

  return {
    across: restingAngle.across + wayAcross * SETTLE_SHARE,
    down: restingAngle.down + wayDown * SETTLE_SHARE,
  }
}

// A layer that floats this high over the card moves this far when the card
// leans all the way.
export function readLayerShift(depth: number, degrees: number): number {
  return depth * Math.sin((degrees * Math.PI) / 180)
}

// From 179 to -179 degrees is a turn of 2, not of 358.
function turnShortWay(degrees: number): number {
  if (degrees > 180) {
    return degrees - 360
  }

  if (degrees < -180) {
    return degrees + 360
  }

  return degrees
}

function keepInside(share: number): number {
  return keepBetween(share, -1, 1)
}

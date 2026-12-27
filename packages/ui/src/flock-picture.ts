import { type Bird, type FlockOfBirds, LEADER, SAG_ALONE } from './flock-birds'
import { type Place, readWireY } from './flock-places'

// Draws every bird as one filled shape: two bent wings, a head and a tail.

interface SheetPoint {
  x: number
  y: number
}

// The body of a bird on the sheet: where it is, how long a wing is, and how
// much of each of its own directions is seen.
interface Pose extends SheetPoint {
  span: number
  side: Place
  up: Place
  ahead: Place
}

// From the middle of the bird, in wings.
interface BodyPoint {
  side: number
  up: number
  ahead: number
}

interface Curve {
  bend: SheetPoint
  end: SheetPoint
}

interface FlockPicture {
  // The birds from the palest to the darkest.
  tones: string[]
  leader: string
  wires: string
  wireOpacity: number
}

export const SHEET_SIDE = 2600

const TONE_COUNT = 4
const HALF_SHEET = SHEET_SIDE / 2
const ROOM = HALF_SHEET * 0.96
// At 224 points on the screen. Smaller drawings get larger birds.
const WING_AT_FULL_SIZE = 62
// Below this side it shows every third bird, and those are larger again.
const FEWER_BIRDS_BELOW = 100
const LARGER_WHEN_FEWER = 1.25
const LEADER_SIZE = 1.25

export function drawFlock(flock: FlockOfBirds, side: number): FlockPicture {
  const tones = Array<string>(TONE_COUNT).fill('')
  const wing = pickWing(side)
  let leader = ''

  for (const [index, bird] of flock.birds.entries()) {
    if (index == LEADER) {
      leader = drawBird(bird, wing * LEADER_SIZE)
    } else if (side >= FEWER_BIRDS_BELOW || index % 3 == 0) {
      const tone = pickTone(bird.strength)

      tones[tone] += drawBird(bird, wing)
    }
  }

  return {
    tones,
    leader,
    wires: drawWire(0, flock.sag) + drawWire(1, flock.sag),
    // Empty wires step back, so the flock has the room for itself.
    wireOpacity: 0.12 + (flock.sag - SAG_ALONE) * 5,
  }
}

function pickWing(side: number): number {
  const wing = WING_AT_FULL_SIZE * (224 / side) ** 0.42

  if (side < FEWER_BIRDS_BELOW) {
    return wing * LARGER_WHEN_FEWER
  }

  return wing
}

function pickTone(strength: number): number {
  const tone = Math.floor(strength * TONE_COUNT)

  return Math.max(0, Math.min(TONE_COUNT - 1, tone))
}

function drawBird(bird: Bird, wing: number): string {
  const { openness } = bird
  const pose = readPose(bird, wing)

  const flap = Math.sin(bird.beat) * 0.62 + 0.28
  // Folded wings lie round on the back and hang below the wire.
  const tipSide = 0.12 + (Math.cos(flap) - 0.12) * openness
  const frontSide = 0.46 - 0.14 * openness
  const backSide = 0.3 - 0.12 * openness
  const lift = Math.sin(flap) * openness

  const tip = { up: lift, ahead: 0.25 * openness - 0.6 }
  const front = { up: lift * 0.75, ahead: 0.24 }
  const back = { up: lift * 0.4, ahead: -0.08 }

  const leftTip = placeOnBody(pose, { ...tip, side: -tipSide })
  const rightTip = placeOnBody(pose, { ...tip, side: tipSide })
  const leftFront = placeOnBody(pose, { ...front, side: -frontSide })
  const rightFront = placeOnBody(pose, { ...front, side: frontSide })
  const leftBack = placeOnBody(pose, { ...back, side: -backSide })
  const rightBack = placeOnBody(pose, { ...back, side: backSide })
  const beak = placeOnBody(pose, { side: 0, up: 0, ahead: 0.52 })
  const tail = placeOnBody(pose, { side: 0, up: 0, ahead: -0.62 })

  return writeCurves(leftTip, [
    { bend: leftFront, end: beak },
    { bend: rightFront, end: rightTip },
    { bend: rightBack, end: tail },
    { bend: leftBack, end: leftTip },
  ])
}

function readPose(bird: Bird, wing: number): Pose {
  const { aheadX, aheadY, aheadZ } = bird
  const build = 0.92 + bird.chance * 0.16
  const nearness = 1 + bird.z * 0.42
  // A bird that sits is seen from near, with its feathers out.
  const roundness = 1 + (1 - bird.openness) * 0.2
  const span = wing * build * nearness * roundness

  // Up is towards the sky and a little towards the viewer.
  const skyY = -0.8
  const skyZ = 0.6
  const sideX = aheadY * skyZ - aheadZ * skyY
  const sideY = -aheadX * skyZ
  const sideZ = aheadX * skyY
  const sideLength = Math.hypot(sideX, sideY, sideZ) + 0.001
  const side = {
    x: sideX / sideLength,
    y: sideY / sideLength,
    z: sideZ / sideLength,
  }

  return {
    x: HALF_SHEET + bird.x * ROOM,
    // On the wire the feet touch it, so the body is above.
    y: HALF_SHEET + bird.y * ROOM - span * 0.42 * (1 - bird.openness),
    span,
    side,
    up: {
      x: side.y * aheadZ - side.z * aheadY,
      y: side.z * aheadX - side.x * aheadZ,
      z: side.x * aheadY - side.y * aheadX,
    },
    ahead: { x: aheadX, y: aheadY, z: aheadZ },
  }
}

function placeOnBody(pose: Pose, point: BodyPoint): SheetPoint {
  const across =
    pose.side.x * point.side + pose.up.x * point.up + pose.ahead.x * point.ahead
  const down =
    pose.side.y * point.side + pose.up.y * point.up + pose.ahead.y * point.ahead

  return {
    x: Math.round(pose.x + across * pose.span),
    y: Math.round(pose.y + down * pose.span),
  }
}

// Written as steps from the start of each curve, which takes fewer letters.
function writeCurves(start: SheetPoint, curves: readonly Curve[]): string {
  let text = `M${start.x} ${start.y}q`
  let from = start

  for (const { bend, end } of curves) {
    text += `${bend.x - from.x} ${bend.y - from.y} ${end.x - from.x} ${end.y - from.y} `
    from = end
  }

  return `${text}z`
}

function drawWire(wire: number, sag: number): string {
  const start = Math.round(HALF_SHEET + readWireY(wire, -1, 0) * ROOM)
  const end = Math.round(HALF_SHEET + readWireY(wire, 1, 0) * ROOM)
  const middle = Math.round((start + end) / 2 + sag * 2 * ROOM)

  return `M0 ${start}Q${HALF_SHEET} ${middle} ${SHEET_SIDE} ${end}`
}

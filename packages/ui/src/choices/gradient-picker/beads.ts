import { keepBetween } from '../../device/keep-between'

export type GradientShape = 'straight' | 'round'

export interface GradientBead {
  id: string
  // Written like #2563eb.
  color: string
  // 0 at the start of the thread, 1 at its end.
  place: number
}

export interface Gradient {
  shape: GradientShape
  // 0 goes up, 90 to the right and 180 down, in steps of 45.
  angle: number
  beads: readonly GradientBead[]
}

export interface BoxPoint {
  x: number
  y: number
}

export interface Thread {
  start: BoxPoint
  end: BoxPoint
}

export interface BoxSize {
  width: number
  height: number
}

interface ThreadPoint {
  place: number
  // How far beside the thread, in points. Below zero is the other side.
  beside: number
}

interface FingerOnBox {
  finger: BoxPoint
  thread: Thread
  box: BoxSize
}

// A gradient needs a color to come from and one to go to.
export const FEWEST_BEADS = 2
export const TURN_STEP = 45

export function sortBeads(beads: readonly GradientBead[]): GradientBead[] {
  return [...beads].sort(function comparePlaces(one, other) {
    return one.place - other.place
  })
}

export function moveBead(
  beads: readonly GradientBead[],
  beadId: string,
  place: number,
): GradientBead[] {
  return beads.map(function placeBead(bead) {
    if (bead.id != beadId) {
      return bead
    }

    return { ...bead, place: keepPlace(place) }
  })
}

export function removeBead(
  beads: readonly GradientBead[],
  beadId: string,
): readonly GradientBead[] {
  if (beads.length <= FEWEST_BEADS) {
    return beads
  }

  return beads.filter(function staysOn(bead) {
    return bead.id != beadId
  })
}

export function colorBead(
  beads: readonly GradientBead[],
  beadId: string,
  color: string,
): GradientBead[] {
  return beads.map(function paintBead(bead) {
    if (bead.id != beadId) {
      return bead
    }

    return { ...bead, color }
  })
}

// A new bead has the color that is already there, so nothing changes until the
// person gives it another one.
export function createBeadAt(
  beads: readonly GradientBead[],
  place: number,
): GradientBead {
  const keptPlace = keepPlace(place)

  return {
    id: createFreeId(beads),
    color: readColorAt(beads, keptPlace),
    place: keptPlace,
  }
}

export function readColorAt(
  beads: readonly GradientBead[],
  place: number,
): string {
  const sortedBeads = sortBeads(beads)

  const beadBefore = sortedBeads.findLast(function isBefore(bead) {
    return bead.place <= place
  })
  const beadAfter = sortedBeads.find(function isAfter(bead) {
    return bead.place > place
  })

  if (beadBefore == null) {
    return beadAfter?.color ?? BLACK
  }

  if (beadAfter == null) {
    return beadBefore.color
  }

  const distance = beadAfter.place - beadBefore.place
  const share = (place - beadBefore.place) / distance

  return mixColors(beadBefore.color, beadAfter.color, share)
}

// Where a bead goes that was added without a finger, with a key or by voice.
export function findWidestGap(beads: readonly GradientBead[]): number {
  let widestGap = 0
  let middleOfWidestGap = 0.5
  let placeBefore: number | null = null

  for (const bead of sortBeads(beads)) {
    if (placeBefore != null && bead.place - placeBefore > widestGap) {
      widestGap = bead.place - placeBefore
      middleOfWidestGap = placeBefore + widestGap / 2
    }

    placeBefore = bead.place
  }

  return middleOfWidestGap
}

// The thread in shares of the box, from 0 to 1. A slanted one goes from corner to
// corner. With a reach of 1 it touches the edges.
export function layThread(gradient: Gradient, reach: number): Thread {
  const middle = { x: 0.5, y: 0.5 }
  const halfReach = reach / 2

  if (gradient.shape == 'round') {
    return { start: middle, end: { x: 0.5 + halfReach, y: 0.5 } }
  }

  const steps = Math.round(gradient.angle / TURN_STEP)
  const radians = (steps * TURN_STEP * Math.PI) / 180
  const across = Math.round(Math.sin(radians)) * halfReach
  const down = -Math.round(Math.cos(radians)) * halfReach

  return {
    start: { x: 0.5 - across, y: 0.5 - down },
    end: { x: 0.5 + across, y: 0.5 + down },
  }
}

export function readPointOnThread(thread: Thread, place: number): BoxPoint {
  const { start, end } = thread

  return {
    x: start.x + (end.x - start.x) * place,
    y: start.y + (end.y - start.y) * place,
  }
}

export function readThreadPoint({
  finger,
  thread,
  box,
}: FingerOnBox): ThreadPoint {
  const across = (thread.end.x - thread.start.x) * box.width
  const down = (thread.end.y - thread.start.y) * box.height
  const fingerAcross = finger.x - thread.start.x * box.width
  const fingerDown = finger.y - thread.start.y * box.height
  const length = Math.sqrt(across * across + down * down)
  const along = (fingerAcross * across + fingerDown * down) / length
  const beside = (fingerDown * across - fingerAcross * down) / length

  return { place: keepPlace(along / length), beside }
}

// The way from the thread to a bead that is pulled off to its side, in points.
export function readSideways(thread: Thread, box: BoxSize): BoxPoint {
  const across = (thread.end.x - thread.start.x) * box.width
  const down = (thread.end.y - thread.start.y) * box.height
  const length = Math.sqrt(across * across + down * down)

  if (length == 0) {
    return { x: 0, y: 1 }
  }

  return { x: -down / length, y: across / length }
}

// How far a bead turns, in degrees, to lie across the thread. The ratio of the
// box counts, because a slanted thread is steeper in a tall one.
export function readBeadTurn(thread: Thread, ratio: number): number {
  const across = (thread.end.x - thread.start.x) * ratio
  const down = thread.end.y - thread.start.y
  const threadTurn = (Math.atan2(down, across) * 180) / Math.PI

  return threadTurn + 90
}

// For the web, and for `experimental_backgroundImage` on a phone.
export function writeCssGradient(gradient: Gradient): string {
  const stops = sortBeads(gradient.beads).map(function writeStop(bead) {
    return `${bead.color} ${Math.round(bead.place * 100)}%`
  })

  if (gradient.shape == 'round') {
    return `radial-gradient(closest-side, ${stops.join(', ')})`
  }

  return `linear-gradient(${writeDirection(gradient)}, ${stops.join(', ')})`
}

export function readTurn(angle: number): number {
  const steps = Math.round(angle / TURN_STEP)
  const degrees = steps * TURN_STEP

  return degrees - Math.floor(degrees / 360) * 360
}

// Such as "to bottom right", because an angle in degrees would miss the corners
// of a box that isn't square.
function writeDirection(gradient: Gradient): string {
  const { start, end } = layThread(gradient, 1)
  const sides = ['to']

  if (end.y < start.y) {
    sides.push('top')
  }

  if (end.y > start.y) {
    sides.push('bottom')
  }

  if (end.x > start.x) {
    sides.push('right')
  }

  if (end.x < start.x) {
    sides.push('left')
  }

  return sides.join(' ')
}

function keepPlace(place: number): number {
  const wholePercent = Math.round(place * 100) / 100

  return keepBetween(wholePercent, 0, 1)
}

function createFreeId(beads: readonly GradientBead[]): string {
  let number = beads.length + 1

  function isTaken(bead: GradientBead) {
    return bead.id == `bead-${number}`
  }

  while (beads.some(isTaken)) {
    number += 1
  }

  return `bead-${number}`
}

function mixColors(color: string, otherColor: string, share: number): string {
  const channelStarts = [1, 3, 5]

  const channels = channelStarts.map(function mixChannel(start) {
    const channel = readChannel(color, start)
    const otherChannel = readChannel(otherColor, start)
    const mixed = Math.round(channel + (otherChannel - channel) * share)

    return mixed.toString(16).padStart(2, '0')
  })

  return `#${channels.join('')}`
}

function readChannel(color: string, start: number): number {
  const channel = Number(`0x${color.slice(start, start + 2)}`)
  const isSixDigitHex = color.startsWith('#') && color.length == 7

  if (isSixDigitHex && Number.isNaN(channel) == false) {
    return channel
  }

  throw new Error(
    `Write the color like #2563eb. This one can't be read: ${color}`,
  )
}

const BLACK = '#000000'

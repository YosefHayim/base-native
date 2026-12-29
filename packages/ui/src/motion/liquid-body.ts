import { keepBetween } from '../device/keep-between'

// The outline of one soft body: where it gives way, how it holds on to another
// body with a neck, and what is left of a torn neck. Only numbers and paths, so
// buttons and toasts draw the same liquid.

// How fast the parts of a liquid body follow their goal.
export const LIQUID_FEEL = {
  leading: { stiffness: 620, damping: 0.88 },
  following: { stiffness: 380, damping: 1 },
  soft: { stiffness: 560, damping: 0.76 },
  held: { stiffness: 1900, damping: 1 },
  back: { stiffness: 1500, damping: 1 },
  quick: { stiffness: 2100, damping: 1 },
  gone: { stiffness: 5200, damping: 1 },
  sway: { stiffness: 900, damping: 0.3 },
} as const

export interface LiquidBox {
  left: number
  right: number
  top: number
  bottom: number
  leftCorner: number
  rightCorner: number
}

// Where a finger rests on a body, and how far each edge sinks there.
export interface LiquidDent {
  across: number
  fromTop: number
  fromBottom: number
}

interface FingerOnBody {
  across: number
  // From 0 at the top edge to 1 at the bottom edge.
  down: number
  // 0 is untouched, 1 is fully pressed.
  press: number
}

// Everything about a neck is measured along the way from the near body to the
// far one, and across that way from its middle line.
interface NeckPoint {
  along: number
  across: number
}

// The side of a body from which a neck grows.
export interface NeckStart {
  edge: number
  half: number
  corner: number
}

interface RoundEnd {
  near: NeckStart
  farCenter: number
  farRadius: number
  hollow: number
}

// A stretched drop has two round ends with straight sides between them.
export interface LiquidDrop {
  start: number
  end: number
  thin: number
}

interface DropNeck {
  near: NeckStart
  drop: LiquidDrop
  hollow: number
}

export interface LiquidNeck {
  nearTouch: NeckPoint
  farTouch: NeckPoint
  hollow: number
  thinnestAt: number
}

interface StretchedDrop {
  front: number
  back: number
  radius: number
}

interface RoundTip {
  center: number
  radius: number
  length: number
  // 1 points on along the way, -1 points back.
  toward: 1 | -1
}

// Turns a place along the way into a place in the picture, written "x y".
type PutPoint = (along: number, across: number) => string

const DEEPEST_DENT = 5.5
const DENT_REACH = 38
const SMALLEST_TIP = 0.15
// The neck starts a little inside its body, so no light shines between them.
const NECK_OVERLAP = 6
const TIP_OVERLAP = 4

export function keepShare(share: number): number {
  return keepBetween(share, 0, 1)
}

export function readFade(at: number, startsAt: number, endsAt: number): number {
  return keepShare((at - startsAt) / (endsAt - startsAt))
}

// The edge under the finger gives way most, the other one a little.
export function readDent({ across, down, press }: FingerOnBody): LiquidDent {
  const depth = DEEPEST_DENT * press

  return {
    across,
    fromTop: depth * (1 - down * 0.85),
    fromBottom: depth * (0.15 + down * 0.85),
  }
}

export function drawLiquidBody(box: LiquidBox, dent?: LiquidDent | null) {
  const { left, right, top, bottom } = box
  const mostCorner = Math.max(Math.min(right - left, bottom - top) / 2, 0)
  const leftCorner = Math.min(box.leftCorner, mostCorner)
  const rightCorner = Math.min(box.rightCorner, mostCorner)
  const flatStart = left + leftCorner
  const flatEnd = right - rightCorner

  let topEdge = `H${flatEnd}`
  let bottomEdge = `H${flatStart}`

  if (dent != null) {
    const reach = Math.min(DENT_REACH, (flatEnd - flatStart) / 2)
    const firstMiddle = flatStart + reach
    const lastMiddle = flatEnd - reach
    const middle = Math.min(Math.max(dent.across, firstMiddle), lastMiddle)
    const start = middle - reach
    const end = middle + reach
    const handle = reach / 2
    const topSink = top + dent.fromTop
    const bottomSink = bottom - dent.fromBottom

    topEdge = [
      `H${start}`,
      `C${start + handle} ${top} ${middle - handle} ${topSink} ${middle} ${topSink}`,
      `C${middle + handle} ${topSink} ${end - handle} ${top} ${end} ${top}`,
      `H${flatEnd}`,
    ].join('')
    bottomEdge = [
      `H${end}`,
      `C${end - handle} ${bottom} ${middle + handle} ${bottomSink} ${middle} ${bottomSink}`,
      `C${middle - handle} ${bottomSink} ${start + handle} ${bottom} ${start} ${bottom}`,
      `H${flatStart}`,
    ].join('')
  }

  return [
    `M${flatStart} ${top}${topEdge}`,
    `A${rightCorner} ${rightCorner} 0 0 1 ${right} ${top + rightCorner}`,
    `V${bottom - rightCorner}`,
    `A${rightCorner} ${rightCorner} 0 0 1 ${flatEnd} ${bottom}${bottomEdge}`,
    `A${leftCorner} ${leftCorner} 0 0 1 ${left} ${bottom - leftCorner}`,
    `V${top + leftCorner}`,
    `A${leftCorner} ${leftCorner} 0 0 1 ${flatStart} ${top}Z`,
  ].join('')
}

// A drop whose front runs ahead gets longer and thinner, so it keeps its volume.
export function stretchDrop({
  front,
  back,
  radius,
}: StretchedDrop): LiquidDrop {
  const stretch = Math.abs(front - back) / 2
  const thin = radius * (radius / (radius + stretch)) ** 0.4
  const center = (front + back) / 2

  return {
    start: center - stretch - radius,
    end: center + stretch + radius,
    thin,
  }
}

// The neck between two bodies is two hollow arcs. Each arc touches both bodies
// without a corner, so the outline stays one line until the neck is gone. Null
// means that they are too far apart, or one inside the other.
export function findNeck({
  near,
  farCenter,
  farRadius,
  hollow,
}: RoundEnd): LiquidNeck | null {
  const cornerAlong = near.edge - near.corner
  const cornerAcross = near.corner - near.half
  const nearReach = near.corner + hollow
  const farReach = farRadius + hollow
  const along = farCenter - cornerAlong
  const across = -cornerAcross
  const distance = Math.hypot(along, across)

  if (distance >= nearReach + farReach) {
    return null
  }

  if (distance <= Math.abs(nearReach - farReach)) {
    return null
  }

  const wayToFoot =
    (nearReach ** 2 - farReach ** 2 + distance ** 2) / (2 * distance)
  const height = Math.sqrt(nearReach ** 2 - wayToFoot ** 2)

  let hollowAlong =
    cornerAlong + (along * wayToFoot + across * height) / distance
  let hollowAcross =
    cornerAcross + (across * wayToFoot - along * height) / distance
  let nearTouch = touchRoundCorner(near, { hollowAlong, hollowAcross, hollow })

  // Past the round corner the arc rests on the straight side.
  if (nearTouch.across > cornerAcross) {
    hollowAlong = near.edge + hollow
    const roomAcross = farReach ** 2 - (hollowAlong - farCenter) ** 2

    if (roomAcross <= 0) {
      return null
    }

    hollowAcross = -Math.sqrt(roomAcross)
    nearTouch = { along: near.edge, across: hollowAcross }
  }

  const halfThickness = -hollowAcross - hollow

  if (halfThickness <= 0) {
    return null
  }

  const farTouch = {
    along: farCenter + ((hollowAlong - farCenter) * farRadius) / farReach,
    across: (hollowAcross * farRadius) / farReach,
  }

  return { nearTouch, farTouch, hollow, thinnestAt: hollowAlong }
}

// The neck holds on to the back end of the drop, then to its straight sides,
// and last to its front end.
export function findNeckToDrop({
  near,
  drop,
  hollow,
}: DropNeck): LiquidNeck | null {
  const farRadius = drop.thin
  const backCenter = drop.start + drop.thin
  const frontCenter = drop.end - drop.thin
  const fromBack = findNeck({
    near,
    farCenter: backCenter,
    farRadius,
    hollow,
  })

  if (fromBack != null && fromBack.thinnestAt <= backCenter) {
    return fromBack
  }

  if (fromBack == null && backCenter > near.edge) {
    return null
  }

  const cornerAcross = near.corner - near.half
  const hollowAcross = -(farRadius + hollow)
  let hollowAlong = near.edge + hollow
  let nearTouch = { along: near.edge, across: hollowAcross }

  if (hollowAcross < cornerAcross) {
    const nearReach = near.corner + hollow
    const roomAlong = nearReach ** 2 - (hollowAcross - cornerAcross) ** 2

    if (roomAlong <= 0) {
      return null
    }

    hollowAlong = near.edge - near.corner + Math.sqrt(roomAlong)
    nearTouch = touchRoundCorner(near, { hollowAlong, hollowAcross, hollow })
  }

  if (hollowAlong > frontCenter) {
    return findNeck({ near, farCenter: frontCenter, farRadius, hollow })
  }

  return {
    nearTouch,
    farTouch: { along: hollowAlong, across: -farRadius },
    hollow,
    thinnestAt: hollowAlong,
  }
}

interface HollowCenter {
  hollowAlong: number
  hollowAcross: number
  hollow: number
}

function touchRoundCorner(
  near: NeckStart,
  { hollowAlong, hollowAcross, hollow }: HollowCenter,
): NeckPoint {
  const cornerAlong = near.edge - near.corner
  const cornerAcross = near.corner - near.half
  const share = near.corner / (near.corner + hollow)

  return {
    along: cornerAlong + (hollowAlong - cornerAlong) * share,
    across: cornerAcross + (hollowAcross - cornerAcross) * share,
  }
}

export function drawNeck(neck: LiquidNeck, putPoint: PutPoint): string {
  const { nearTouch, farTouch, hollow } = neck
  const inside = nearTouch.along - NECK_OVERLAP

  return [
    `M${putPoint(inside, nearTouch.across)}`,
    `L${putPoint(nearTouch.along, nearTouch.across)}`,
    `A${hollow} ${hollow} 0 0 0 ${putPoint(farTouch.along, farTouch.across)}`,
    `L${putPoint(farTouch.along, -farTouch.across)}`,
    `A${hollow} ${hollow} 0 0 0 ${putPoint(nearTouch.along, -nearTouch.across)}`,
    `L${putPoint(inside, -nearTouch.across)}Z`,
  ].join('')
}

// What is left of a torn neck on a round end, drawing back into it.
export function drawRoundTip(
  { center, radius, length, toward }: RoundTip,
  putPoint: PutPoint,
): string {
  if (length < SMALLEST_TIP) {
    return ''
  }

  const share = radius / (radius + length * 0.22)
  const touchAlong = center + toward * radius * share
  // The same turning direction as the bodies, or the overlap would be a hole.
  const touchAcross = toward * radius * Math.sqrt(1 - share ** 2)
  const handle = center + (toward * radius) / share
  const tip = center + toward * (radius + length)

  return [
    `M${putPoint(touchAlong, -touchAcross)}`,
    `Q${putPoint(handle, 0)} ${putPoint(tip, 0)}`,
    `Q${putPoint(handle, 0)} ${putPoint(touchAlong, touchAcross)}Z`,
  ].join('')
}

// The same on a straight side that stands at 0.
export function drawFlatTip(length: number, putPoint: PutPoint): string {
  if (length < SMALLEST_TIP) {
    return ''
  }

  return [
    `M${putPoint(-TIP_OVERLAP, -length)}L${putPoint(0, -length)}`,
    `Q${putPoint(0, 0)} ${putPoint(length, 0)}`,
    `Q${putPoint(0, 0)} ${putPoint(0, length)}`,
    `L${putPoint(-TIP_OVERLAP, length)}Z`,
  ].join('')
}

export function putAcross(middle: number): PutPoint {
  return function putPoint(along, across) {
    return `${along} ${middle + across}`
  }
}

export function putUpward(middle: number, start: number): PutPoint {
  return function putPoint(along, across) {
    return `${middle + across} ${start - along}`
  }
}

export function putDownward(middle: number, start: number): PutPoint {
  return function putPoint(along, across) {
    return `${middle - across} ${start + along}`
  }
}

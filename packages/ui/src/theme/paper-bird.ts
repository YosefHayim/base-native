import { mixPoints } from './scene-motion'
import type { Point } from './spread-outlines'

interface SpacePoint extends Point {
  // Towards the eye.
  z: number
}

interface BirdCorner {
  // In the flat triangle that the page is folded to, and in the open bird. The
  // beak points to the right, and the triangle is 1 high.
  inTriangle: Point
  inBird: SpacePoint
}

type CornerName =
  | 'chest'
  | 'back'
  | 'rump'
  | 'belly'
  | 'tail'
  | 'head'
  | 'throat'
  | 'beak'
  | 'nearWing'
  | 'farWing'

interface BirdSide {
  corners: [CornerName, CornerName, CornerName]
  // How much darker than flat paper it is.
  shade: number
}

export interface BirdFacet {
  corners: Point[]
  shade: number
}

const CORNERS: Record<CornerName, BirdCorner> = {
  chest: { inTriangle: { x: 0.5, y: 0 }, inBird: { x: 0.2, y: -0.02, z: 0 } },
  back: { inTriangle: { x: 0.25, y: 0 }, inBird: { x: 0.01, y: -0.03, z: 0 } },
  rump: { inTriangle: { x: 0, y: 0 }, inBird: { x: -0.2, y: 0, z: 0 } },
  belly: { inTriangle: { x: 0.2, y: 0 }, inBird: { x: 0.03, y: 0.2, z: 0 } },
  tail: { inTriangle: { x: 0, y: 0 }, inBird: { x: -0.5, y: -0.17, z: 0 } },
  head: { inTriangle: { x: 0.5, y: 0 }, inBird: { x: 0.38, y: -0.3, z: 0 } },
  throat: { inTriangle: { x: 0.5, y: 0 }, inBird: { x: 0.42, y: -0.2, z: 0 } },
  beak: { inTriangle: { x: 0.5, y: 0 }, inBird: { x: 0.55, y: -0.2, z: 0 } },
  nearWing: {
    inTriangle: { x: 0, y: -0.5 },
    inBird: { x: -0.1, y: 0, z: 0.64 },
  },
  farWing: {
    inTriangle: { x: 0, y: 0.5 },
    inBird: { x: -0.1, y: 0, z: -0.64 },
  },
}

// From the back to the front.
const SIDES: BirdSide[] = [
  { corners: ['chest', 'back', 'farWing'], shade: 0.28 },
  { corners: ['back', 'rump', 'farWing'], shade: 0.36 },
  { corners: ['back', 'belly', 'tail'], shade: 0.24 },
  { corners: ['chest', 'belly', 'throat'], shade: 0.2 },
  { corners: ['chest', 'throat', 'head'], shade: 0.12 },
  { corners: ['head', 'throat', 'beak'], shade: 0.32 },
  { corners: ['chest', 'rump', 'belly'], shade: 0.17 },
  { corners: ['chest', 'back', 'nearWing'], shade: 0.05 },
  { corners: ['back', 'rump', 'nearWing'], shade: 0.14 },
]

const WING_LENGTH = 0.64
const WING_LIFT = 0.42

// The eye is a little to the side and above, so both wings are seen.
const SEEN_FROM_SIDE = 0.3
const SEEN_FROM_ABOVE = 0.34

export function drawBird({
  opened,
  flap,
}: {
  // From 0, the flat triangle, to 1, the open bird.
  opened: number
  // From -1, wings down, to 1, wings up.
  flap: number
}): BirdFacet[] {
  function placeCorner(name: CornerName): Point {
    const { inTriangle, inBird } = CORNERS[name]
    const wayToTip = Math.abs(inBird.z) / WING_LENGTH
    const flapped = inBird.y - wayToTip * flap * WING_LIFT

    const seen = {
      x: inBird.x + inBird.z * SEEN_FROM_SIDE,
      y: flapped + inBird.z * SEEN_FROM_ABOVE,
    }

    return mixPoints(inTriangle, seen, opened)
  }

  return SIDES.map(function drawSide({ corners, shade }) {
    const flatShade = 0.08

    return {
      corners: corners.map(placeCorner),
      shade: flatShade + (shade - flatShade) * opened,
    }
  })
}

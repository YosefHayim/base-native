import type { BodySide } from './body-map-drawing'
import {
  drawClosed,
  type Line,
  mirrorLine,
  type Point,
  spreadLine,
  turnLine,
} from './body-map-lines'

type MiddleArea =
  'head' | 'neck' | 'chest' | 'belly' | 'upper-back' | 'lower-back'

type PairedArea =
  | 'shoulder'
  | 'upper-arm'
  | 'elbow'
  | 'forearm'
  | 'hand'
  | 'hip'
  | 'thigh'
  | 'knee'
  | 'shin'
  | 'foot'
  | 'glute'
  | 'hamstring'
  | 'calf'
  | 'heel'

export type BodyAreaId = MiddleArea | `${'left' | 'right'}-${PairedArea}`

export interface BodyArea {
  id: BodyAreaId
  path: string
  corners: Line
  middle: Point
}

// An area lies between lines across the body. They reach over its edge, which
// gives a finger room beside a thin arm, and the figure cuts the drawing off.
const ABOVE_HEAD: Line = [
  [60, -20],
  [-60, -20],
]

const JAW = spreadLine([
  [0, 101],
  [13, 98],
  [25, 88],
  [44, 66],
])

const NAPE = spreadLine([
  [0, 88],
  [18, 85],
  [44, 72],
])

const COLLARBONES = spreadLine([
  [0, 141],
  [9, 139],
  [26, 130],
  [44, 120],
])

const NECK_ROOT = spreadLine([
  [0, 130],
  [18, 127.6],
  [44, 118],
])

const SHOULDER_FOLD: Line = [
  [44, 119],
  [55, 142],
  [61, 164],
  [67, 182],
  [75.4, 202],
]

const SHOULDER_END: Line = [
  [75.4, 202],
  [84, 212],
  [97, 217],
  [118, 206],
  [140, 190],
]

const BESIDE_SHOULDER: Line = [
  [140, 180],
  [120, 100],
]

const ELBOW_TOP: Line = [
  [82, 275],
  [96, 265],
  [108, 262],
  [122, 265],
  [150, 277],
]

const ELBOW_END: Line = [
  [88, 307],
  [106, 321],
  [118, 324],
  [132, 319],
  [162, 302],
]

const WRIST: Line = [
  [92, 372],
  [112, 384],
  [122, 391],
  [132, 392],
  [148, 384],
  [170, 370],
]

const BELOW_HAND: Line = [
  [170, 500],
  [92, 500],
]

const RIBS = spreadLine([
  [0, 224],
  [16, 227],
  [42, 239],
  [80, 249],
])

const GROIN: Line = [
  [0, 397],
  [9, 389],
  [28, 364],
  [50, 338],
  [80, 312],
]

const THIGH_TOP: Line = [
  [0, 397],
  [9, 389],
  [24, 382],
  [48, 383],
  [80, 392],
]

const BACK_RIBS = spreadLine([
  [0, 262],
  [34, 256],
  [80, 238],
])

const SACRUM: Line = [
  [0, 344],
  [16, 336],
  [44, 324],
  [80, 316],
]

const SEAT_END: Line = [
  [0, 398],
  [16, 406],
  [40, 408],
  [80, 396],
]

const KNEE_TOP: Line = [
  [0, 524],
  [20, 507],
  [37, 503],
  [54, 507],
  [76, 524],
]

const KNEE_END: Line = [
  [0, 548],
  [20, 565],
  [37, 569],
  [54, 565],
  [76, 548],
]

const ANKLE: Line = [
  [0, 682],
  [24, 695],
  [37, 698],
  [50, 695],
  [76, 682],
]

const BELOW_FOOT: Line = [
  [80, 764],
  [0, 764],
]

const SHOULDER = [SHOULDER_FOLD, SHOULDER_END, BESIDE_SHOULDER]
const UPPER_ARM = [SHOULDER_END, turnLine(ELBOW_TOP)]
const ELBOW = [ELBOW_TOP, turnLine(ELBOW_END)]
const FOREARM = [ELBOW_END, turnLine(WRIST)]
const HAND = [WRIST, BELOW_HAND]
const HIP = [GROIN, turnLine(THIGH_TOP)]
const THIGH = [THIGH_TOP, turnLine(KNEE_TOP)]
const GLUTE = [SACRUM, turnLine(SEAT_END)]
const HAMSTRING = [SEAT_END, turnLine(KNEE_TOP)]
const KNEE = [KNEE_TOP, turnLine(KNEE_END)]
const LOWER_LEG = [KNEE_END, turnLine(ANKLE)]
const FOOT = [ANKLE, BELOW_FOOT]

const CHEST = [
  COLLARBONES,
  SHOULDER_FOLD,
  turnLine(RIBS),
  turnLine(mirrorLine(SHOULDER_FOLD)),
]

const UPPER_BACK = [
  NECK_ROOT,
  SHOULDER_FOLD,
  turnLine(BACK_RIBS),
  turnLine(mirrorLine(SHOULDER_FOLD)),
]

// From head to foot, the order in which a keyboard and a screen reader walk.
export const BODY_AREAS = {
  front: [
    describeArea('head', [ABOVE_HEAD, JAW]),
    describeArea('neck', [JAW, turnLine(COLLARBONES)]),
    ...describePair('front', 'shoulder', SHOULDER),
    describeArea('chest', CHEST),
    ...describePair('front', 'upper-arm', UPPER_ARM),
    ...describePair('front', 'elbow', ELBOW),
    describeArea('belly', [RIBS, turnLine(GROIN), mirrorLine(GROIN)]),
    ...describePair('front', 'forearm', FOREARM),
    ...describePair('front', 'hip', HIP),
    ...describePair('front', 'hand', HAND),
    ...describePair('front', 'thigh', THIGH),
    ...describePair('front', 'knee', KNEE),
    ...describePair('front', 'shin', LOWER_LEG),
    ...describePair('front', 'foot', FOOT),
  ],
  back: [
    describeArea('head', [ABOVE_HEAD, NAPE]),
    describeArea('neck', [NAPE, turnLine(NECK_ROOT)]),
    ...describePair('back', 'shoulder', SHOULDER),
    describeArea('upper-back', UPPER_BACK),
    ...describePair('back', 'upper-arm', UPPER_ARM),
    ...describePair('back', 'elbow', ELBOW),
    describeArea('lower-back', [BACK_RIBS, turnLine(spreadLine(SACRUM))]),
    ...describePair('back', 'forearm', FOREARM),
    ...describePair('back', 'glute', GLUTE),
    ...describePair('back', 'hand', HAND),
    ...describePair('back', 'hamstring', HAMSTRING),
    ...describePair('back', 'knee', KNEE),
    ...describePair('back', 'calf', LOWER_LEG),
    ...describePair('back', 'heel', FOOT),
  ],
}

// Left and right are the person's own. When we face somebody, their left is on
// the right of the picture.
function describePair(
  side: BodySide,
  name: PairedArea,
  lines: readonly Line[],
): BodyArea[] {
  const mirroredLines = lines.map(mirrorLine)

  if (side == 'front') {
    return [
      describeArea(`left-${name}`, lines),
      describeArea(`right-${name}`, mirroredLines),
    ]
  }

  return [
    describeArea(`left-${name}`, mirroredLines),
    describeArea(`right-${name}`, lines),
  ]
}

function describeArea(id: BodyAreaId, lines: readonly Line[]): BodyArea {
  const corners = lines.flat()

  const across = corners.map(function readAcross(corner) {
    return corner[0]
  })

  const down = corners.map(function readDown(corner) {
    return corner[1]
  })

  const middle: Point = [
    (Math.min(...across) + Math.max(...across)) / 2,
    (Math.min(...down) + Math.max(...down)) / 2,
  ]

  return { id, path: drawClosed(lines), corners, middle }
}

export function findBodyArea(
  side: BodySide,
  place: Point,
): BodyAreaId | undefined {
  const touchedArea = BODY_AREAS[side].find(function holdsPlace(area) {
    return isInside(place, area.corners)
  })

  return touchedArea?.id
}

// A line from the place to the far right leaves an area once more than it
// enters it, but only when it began inside.
function isInside([across, down]: Point, corners: Line): boolean {
  let hasOddCrossings = false

  for (const [index, corner] of corners.entries()) {
    const nextCorner = corners[(index + 1) % corners.length] ?? corner
    const isEdgeAtHeight = corner[1] > down != nextCorner[1] > down

    if (isEdgeAtHeight) {
      const share = (down - corner[1]) / (nextCorner[1] - corner[1])
      const edgeAcross = corner[0] + share * (nextCorner[0] - corner[0])

      if (across < edgeAcross) {
        hasOddCrossings = hasOddCrossings == false
      }
    }
  }

  return hasOddCrossings
}

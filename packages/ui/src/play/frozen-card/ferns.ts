import type { ScratchCardSize } from '../scratch-card/grid'

// All lines of one group are as long as each other, so one number says how far
// they have grown.
export interface FernGroup {
  id: string
  lines: string
  length: number
  // When in the growth of the frost the group begins, from 0 to 1.
  startsAt: number
  width: number
}

interface StemKind {
  name: string
  count: number
  length: number
  startsAt: number
  width: number
}

interface Joint {
  x: number
  y: number
  degrees: number
}

// One drawing for every card. It is stretched to the size of the card.
export const FROST_SIZE: ScratchCardSize = { width: 640, height: 400 }

const STEM_KINDS: readonly StemKind[] = [
  { name: 'long', count: 19, length: 204, startsAt: 0, width: 1.9 },
  { name: 'short', count: 27, length: 112, startsAt: 0.08, width: 1.5 },
]

// How long the twigs are at each joint of a stem, against the stem itself.
const TWIG_SHARES = [0.34, 0.31, 0.27, 0.21, 0.15, 0.09]
const JOINT_COUNT = 7

export function createFerns(): FernGroup[] {
  return STEM_KINDS.flatMap(growFernsOfOneKind)
}

function growFernsOfOneKind(kind: StemKind): FernGroup[] {
  const stems = Array.from({ length: kind.count }).map(
    function bendOneStem(_emptyStem, stemNumber) {
      return bendStem(kind, stemNumber)
    },
  )

  const twigGroups = TWIG_SHARES.map(
    function growAtOneJoint(twigShare, twigNumber): FernGroup {
      const length = Math.round(kind.length * twigShare)

      const twigs = stems.map(function drawPair(joints) {
        return drawTwigPair(joints[twigNumber + 1], length)
      })

      return {
        id: `${kind.name}-twigs-${twigNumber}`,
        lines: twigs.join(''),
        length,
        startsAt: kind.startsAt + 0.1 + twigNumber * 0.06,
        width: kind.width * 0.7,
      }
    },
  )

  return [
    {
      id: `${kind.name}-stems`,
      lines: stems.map(drawStem).join(''),
      length: kind.length,
      startsAt: kind.startsAt,
      width: kind.width,
    },
    ...twigGroups,
  ]
}

// A stem starts at the edge of the card and bends a little on its way in.
function bendStem(kind: StemKind, stemNumber: number): Joint[] {
  const { width, height } = FROST_SIZE
  const uneven = readUneven(stemNumber + kind.count)
  const wayAround = 2 * (width + height)
  const share = (stemNumber + 0.5 + uneven * 0.9) / kind.count
  const { x, y } = findPlaceOnEdge(share * wayAround)
  const towardMiddle = Math.atan2(height / 2 - y, width / 2 - x)
  const bend = readUneven(stemNumber * 3 + 5) * 22
  const step = kind.length / (JOINT_COUNT - 1)

  const joints: Joint[] = [
    { x, y, degrees: (towardMiddle * 180) / Math.PI + uneven * 76 },
  ]

  while (joints.length < JOINT_COUNT) {
    const lastJoint = joints.at(-1) ?? { x, y, degrees: 0 }
    const nextPlace = walk(lastJoint, step)

    joints.push({ ...nextPlace, degrees: lastJoint.degrees + bend })
  }

  return joints
}

function drawStem(joints: readonly Joint[]): string {
  const places = joints.map(function writePlace(joint) {
    return `${joint.x} ${joint.y}`
  })

  return `M${places.join('L')}`
}

function drawTwigPair(joint: Joint | undefined, length: number): string {
  if (joint == null) {
    return ''
  }

  const left = walk({ ...joint, degrees: joint.degrees + 48 }, length)
  const right = walk({ ...joint, degrees: joint.degrees - 56 }, length)
  const start = `M${joint.x} ${joint.y}`

  return `${start}L${left.x} ${left.y}${start}L${right.x} ${right.y}`
}

// Between -0.5 and 0.5, and the same on the server and in the browser.
function readUneven(number: number): number {
  return ((number * number * 37 + number * 61) % 101) / 100 - 0.5
}

function findPlaceOnEdge(along: number) {
  const { width, height } = FROST_SIZE

  if (along < width) {
    return { x: along, y: 0 }
  }

  if (along < width + height) {
    return { x: width, y: along - width }
  }

  if (along < width * 2 + height) {
    return { x: width * 2 + height - along, y: height }
  }

  return { x: 0, y: Math.max(2 * (width + height) - along, 0) }
}

function walk({ x, y, degrees }: Joint, distance: number) {
  const angle = (degrees * Math.PI) / 180

  return {
    x: Math.round((x + Math.cos(angle) * distance) * 10) / 10,
    y: Math.round((y + Math.sin(angle) * distance) * 10) / 10,
  }
}

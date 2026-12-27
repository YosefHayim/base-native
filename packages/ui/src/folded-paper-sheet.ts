// The square sheet and its creases: the real crease pattern of a paper crane.
// The sheet has four quarters. Two become wings, one the neck and one the tail.
// Every quarter has a spine, which is its diagonal, and two mirrored halves.

export interface Place {
  x: number
  y: number
  z: number
}

export type CornerKind =
  | 'middle'
  // On the line from the middle to the edge, where the edge folds in.
  | 'shoulder'
  // The middle of an edge of the sheet.
  | 'edge'
  // The three lines that run to the tip: the diagonal, the fold and the hem.
  | 'spine'
  | 'fold'
  | 'hem'
  | 'tip'

type QuarterRole = 'wing' | 'neck' | 'tail'

export interface Quarter {
  role: QuarterRole
  // Where its diagonal points, seen from above.
  angle: number
  // How far along the way to the tip it folds again, from 0 to 1.
  collar: number
  bendOnSpine: number
  bendOnFold: number
}

export interface CornerPlan {
  kind: CornerKind
  quarter: Quarter
  // Which half of the quarter: -1, 1, or 0 for the diagonal.
  side: number
  // How far along the way to the tip, from 0 to 1.
  reach: number
  // The same place as a sum: so much along the median, so much along the
  // diagonal. The median is the line from the middle to an edge.
  alongMedian: number
  alongDiagonal: number
  medianAngle: number
}

export interface Corner extends CornerPlan, Place {
  speedX: number
  speedY: number
  speedZ: number
  // 0 in the middle of the sheet, 1 on its edge. The printed rings follow it.
  ring: number
}

export interface Panel {
  corners: Corner[]
}

// Paper doesn't stretch: this length stays the same in every form.
interface PaperLength {
  from: Corner
  to: Corner
  length: number
}

export interface Sheet {
  corners: Corner[]
  panels: Panel[]
  lengths: PaperLength[]
}

export const SHOULDER_DISTANCE = 2 - Math.SQRT2
export const SPINE_START = Math.SQRT2 - 1

const EIGHTH_TURN = Math.PI / 4
const HALVES = [-1, 1]

const FRONT_WING: Quarter = {
  role: 'wing',
  angle: 0,
  collar: 0.2,
  bendOnSpine: 0.52,
  bendOnFold: 0.52,
}

const NECK: Quarter = {
  role: 'neck',
  angle: Math.PI / 2,
  collar: 0.115,
  bendOnSpine: 0.7,
  bendOnFold: 0.8,
}

const BACK_WING: Quarter = { ...FRONT_WING, angle: Math.PI }

const TAIL: Quarter = {
  role: 'tail',
  angle: (Math.PI * 3) / 2,
  collar: 0.177,
  bendOnSpine: 0.6,
  bendOnFold: 0.6,
}

export const LIFTED_QUARTER = FRONT_WING

export function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share
}

// Both tilts are measured from hanging straight down. A quarter turn is flat.
export function placeInSheet(
  corner: CornerPlan,
  medianTilt: number,
  diagonalTilt: number,
): Place {
  const medianOut = corner.alongMedian * Math.sin(medianTilt)
  const diagonalOut = corner.alongDiagonal * Math.sin(diagonalTilt)
  const { angle } = corner.quarter

  return {
    x: medianOut * Math.cos(corner.medianAngle) + diagonalOut * Math.cos(angle),
    y:
      -corner.alongMedian * Math.cos(medianTilt) -
      corner.alongDiagonal * Math.cos(diagonalTilt),
    z: medianOut * Math.sin(corner.medianAngle) + diagonalOut * Math.sin(angle),
  }
}

export function createSheet(): Sheet {
  const corners: Corner[] = []
  const panels: Panel[] = []

  function addCorner(plan: CornerPlan): Corner {
    const flatPlace = placeInSheet(plan, Math.PI / 2, Math.PI / 2)

    const corner = {
      ...plan,
      ...flatPlace,
      speedX: 0,
      speedY: 0,
      speedZ: 0,
      ring: plan.alongMedian + plan.alongDiagonal / Math.SQRT2,
    }

    corners.push(corner)

    return corner
  }

  function addOnMedian(quarter: Quarter, kind: CornerKind, distance: number) {
    return addCorner({
      kind,
      quarter,
      side: 0,
      reach: 0,
      alongMedian: distance,
      alongDiagonal: 0,
      medianAngle: quarter.angle + EIGHTH_TURN,
    })
  }

  const middle = addOnMedian(FRONT_WING, 'middle', 0)

  // Neighboring quarters share the line between them.
  const afterFrontWing = {
    shoulder: addOnMedian(FRONT_WING, 'shoulder', SHOULDER_DISTANCE),
    edge: addOnMedian(FRONT_WING, 'edge', 1),
  }
  const afterNeck = {
    shoulder: addOnMedian(NECK, 'shoulder', SHOULDER_DISTANCE),
    edge: addOnMedian(NECK, 'edge', 1),
  }
  const afterBackWing = {
    shoulder: addOnMedian(BACK_WING, 'shoulder', SHOULDER_DISTANCE),
    edge: addOnMedian(BACK_WING, 'edge', 1),
  }
  const afterTail = {
    shoulder: addOnMedian(TAIL, 'shoulder', SHOULDER_DISTANCE),
    edge: addOnMedian(TAIL, 'edge', 1),
  }

  const quarters = [
    { quarter: FRONT_WING, before: afterTail, after: afterFrontWing },
    { quarter: NECK, before: afterFrontWing, after: afterNeck },
    { quarter: BACK_WING, before: afterNeck, after: afterBackWing },
    { quarter: TAIL, before: afterBackWing, after: afterTail },
  ]

  for (const { quarter, before, after } of quarters) {
    function addOnSpine(kind: CornerKind, reach: number) {
      return addCorner({
        kind,
        quarter,
        side: 0,
        reach,
        alongMedian: 0,
        alongDiagonal: mix(SPINE_START, Math.SQRT2, reach),
        medianAngle: 0,
      })
    }

    const spineStart = addOnSpine('spine', 0)
    const spineBend = addOnSpine('spine', quarter.bendOnSpine)
    const tip = addOnSpine('tip', 1)

    for (const side of HALVES) {
      let { shoulder, edge } = after

      if (side == -1) {
        shoulder = before.shoulder
        edge = before.edge
      }

      function addOnWayToTip(kind: CornerKind, start: number, reach: number) {
        return addCorner({
          kind,
          quarter,
          side,
          reach,
          alongMedian: start * (1 - reach),
          alongDiagonal: Math.SQRT2 * reach,
          medianAngle: quarter.angle + side * EIGHTH_TURN,
        })
      }

      const foldCollar = addOnWayToTip(
        'fold',
        SHOULDER_DISTANCE,
        quarter.collar,
      )
      const foldBend = addOnWayToTip(
        'fold',
        SHOULDER_DISTANCE,
        quarter.bendOnFold,
      )
      const hemBend = addOnWayToTip('hem', 1, quarter.bendOnSpine)

      const halfPanels = [
        [middle, shoulder, spineStart],
        [shoulder, foldCollar, spineStart],
        [spineStart, foldCollar, foldBend, spineBend],
        [spineBend, foldBend, tip],
        [shoulder, edge, foldCollar],
        [edge, hemBend, foldBend, foldCollar],
        [hemBend, tip, foldBend],
      ]

      // Both halves go the same way round, so that every panel shows the same
      // side of the paper.
      for (const panelCorners of halfPanels) {
        if (side == 1) {
          panelCorners.reverse()
        }

        panels.push({ corners: panelCorners })
      }
    }
  }

  return { corners, panels, lengths: measureLengths(panels) }
}

function measureLengths(panels: readonly Panel[]): PaperLength[] {
  const lengths: PaperLength[] = []
  const measuredFrom = new Map<Corner, Set<Corner>>()

  for (const panel of panels) {
    for (const from of panel.corners) {
      for (const to of panel.corners) {
        const isMeasured =
          measuredFrom.get(from)?.has(to) || measuredFrom.get(to)?.has(from)

        if (from != to && isMeasured != true) {
          const measuredTo = measuredFrom.get(from) ?? new Set()

          measuredTo.add(to)
          measuredFrom.set(from, measuredTo)
          lengths.push({
            from,
            to,
            length: Math.hypot(to.x - from.x, to.z - from.z),
          })
        }
      }
    }
  }

  return lengths
}

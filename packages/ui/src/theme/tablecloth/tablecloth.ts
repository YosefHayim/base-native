import { mix, readShare, round, smoothen, writePoint } from '../scene-motion'
import { drawPolygon, type Point } from '../spread-outlines'
import type {
  PageCut,
  SceneScreen,
  SceneShape,
} from '../theme-scene/theme-scene'

type Screen = Pick<SceneScreen, 'width' | 'height'>

// The edge of the page while it is pulled away like a cloth.
interface Hem {
  points: Point[]
  // Points along the pull, one long.
  direction: Point
  // Everything behind this place is certainly cloth.
  safePlace: Point
}

const STEPS = 72
const FAR_AWAY = 400

// The cloth is pulled to the lower left. It leaves the upper right corner first,
// and near his hands it is always a little ahead.
export function pullHem(
  share: number,
  hands: Point,
  { width, height }: Screen,
): Hem {
  const length = Math.hypot(width, height)
  const direction = { x: -width / length, y: height / length }
  const across = { x: -direction.y, y: direction.x }
  const corner = { x: width, y: 0 }

  function readAcross(place: Point): number {
    return (place.x - corner.x) * across.x + (place.y - corner.y) * across.y
  }

  const handsAcross = readAcross(hands)
  const lead = length * 0.16 * Math.sin(share * Math.PI)
  const pulled = mix(-0.24, 1.06, share) * length
  const flutter = length * 0.008 * Math.sin(share * Math.PI)

  const pulls = listShares().map(function placeOnHem(step) {
    const place = mix(-length, length, step)
    const besideHands = (place - handsAcross) / (length * 0.22)
    const ahead =
      lead * Math.exp(-(besideHands ** 2)) +
      flutter * Math.sin(place / 38 + share * 12)

    return { place, along: pulled + ahead }
  })
  const farthest = Math.max(
    ...pulls.map(function readAlong({ along }) {
      return along
    }),
  )

  function placeOnScreen(place: number, along: number): Point {
    return {
      x: corner.x + across.x * place + direction.x * along,
      y: corner.y + across.y * place + direction.y * along,
    }
  }

  return {
    points: pulls.map(function placeCorner({ place, along }) {
      return placeOnScreen(place, along)
    }),
    direction,
    safePlace: placeOnScreen(0, farthest),
  }
}

export function cutBehindHem(
  { points, direction, safePlace }: Hem,
  { width, height }: Screen,
): PageCut {
  // The hem runs from the lower right to the upper left. A browser moves all that
  // is above the screen to its upper edge, so the corners must lie straight.
  const farCorners = [
    { x: -FAR_AWAY, y: 0 },
    { x: -FAR_AWAY, y: height + FAR_AWAY },
    { x: width + FAR_AWAY, y: height + FAR_AWAY },
  ]

  return {
    kind: 'cut',
    outline: [...points, ...farCorners],
    phoneCut: { kind: 'line', through: safePlace, arrow: direction },
  }
}

// Two soft lines that follow the hem, and the thin edge of the cloth itself.
export function drawHem({ points, direction }: Hem): SceneShape[] {
  const folds = [
    { behind: 0, strokeWidth: 1.5, opacity: 0.5 },
    { behind: 14, strokeWidth: 3, opacity: 0.14 },
    { behind: 34, strokeWidth: 5, opacity: 0.08 },
  ]

  return folds.map(function drawFold({ behind, strokeWidth, opacity }) {
    const line = points.map(function moveBehind({ x, y }) {
      return writePoint({
        x: x + direction.x * behind,
        y: y + direction.y * behind,
      })
    })

    return {
      path: `M${line.join('L')}`,
      stroke: 'ink',
      strokeWidth,
      opacity,
    }
  })
}

// The new page comes out of the hat: first a thin corner straight up, then it
// opens to both sides and falls over everything, down to the floor.
export function unfoldCloth(
  share: number,
  hat: Point,
  { width, height }: Screen,
): PageCut {
  const farthest = Math.hypot(width, height) * 1.1

  function readReach(fromUpright: number): number {
    const later = 0.42 * Math.abs(fromUpright)
    const unfolded = readShare(share, later, later + 0.56) ** 1.6
    const waves = Math.sin(fromUpright * 26 + share * 9)

    return farthest * unfolded * (1 + 0.05 * waves * (1 - unfolded))
  }

  const outline = listShares().map(function placeEdge(step) {
    const fromUpright = mix(-1, 1, step)

    return moveFromHat(hat, fromUpright, readReach(fromUpright))
  })

  // The largest circle through the hat that lies inside the cloth.
  const diameters = listShares().map(function measure(step) {
    const fromUpright = mix(-0.46, 0.46, step)

    return readReach(fromUpright) / Math.cos(fromUpright * Math.PI)
  })
  const radius = Math.max(Math.min(...diameters) / 2, 0.5)

  return {
    kind: 'cut',
    outline,
    phoneCut: {
      kind: 'oval',
      middle: { x: hat.x, y: hat.y - radius },
      radiusAlong: radius,
      radiusAcross: radius,
      turn: 0,
    },
  }
}

// The folds run out of the hat, and get smooth when the cloth lies.
export function drawUnfolding(
  cut: PageCut,
  hat: Point,
  share: number,
): SceneShape[] {
  const strength = 1 - smoothen(readShare(share, 0.5, 0.95))
  const edge = drawPolygon(cut.outline)
  const folds = cut.outline
    .filter(function isEverySixth(_corner, order) {
      return order % 6 == 3
    })
    .map(function drawFold({ x, y }) {
      const start = { x: mix(hat.x, x, 0.12), y: mix(hat.y, y, 0.12) }
      const end = { x: mix(hat.x, x, 0.86), y: mix(hat.y, y, 0.86) }

      return `M${writePoint(start)}L${writePoint(end)}`
    })

  return [
    {
      path: edge,
      stroke: 'ink',
      strokeWidth: 1.5,
      opacity: round(0.6 * strength),
    },
    {
      path: folds.join(''),
      stroke: 'ink',
      strokeWidth: 1.5,
      opacity: round(0.16 * strength),
    },
  ]
}

function moveFromHat(hat: Point, fromUpright: number, distance: number): Point {
  const angle = fromUpright * Math.PI

  return {
    x: hat.x + Math.sin(angle) * distance,
    y: hat.y - Math.cos(angle) * distance,
  }
}

function listShares(): number[] {
  return [...Array(STEPS + 1).keys()].map(function toShare(step) {
    return step / STEPS
  })
}

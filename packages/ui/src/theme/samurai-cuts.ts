import { mix, mixPoints, readShare, slowDown, smoothen } from './scene-motion'
import type { Box, Point } from './spread-outlines'
import type {
  PageBoard,
  PagePiece,
  SceneScreen,
} from './theme-scene/theme-scene'

export interface Cut {
  from: Point
  to: Point
}

interface FallingPiece {
  outline: Point[]
  phoneCut: NonNullable<PagePiece['cut']>['phoneCut']
  // It slides along the cut first, slowly, and falls later.
  slidesTo: Point
  slidesAt: number
  fallsAt: number
  goneAt: number
  spin: number
  // The pieces further back are a little darker, so each edge is seen.
  shadow: number
}

interface Door {
  box: Box
  hinge: 'left' | 'right'
  opensAt: number
  openAt: number
}

const SLIDE_SECONDS = 0.3

export function findCutsToDark({ width, height }: SceneScreen): Cut[] {
  const upper = {
    from: { x: 0, y: height * 0.4 },
    to: { x: width, y: height * 0.13 },
  }
  const lower = {
    from: { x: 0, y: height * 0.55 },
    to: { x: width, y: height * 0.84 },
  }

  return [
    upper,
    lower,
    {
      from: mixPoints(lower.from, lower.to, 0.62),
      to: mixPoints(upper.from, upper.to, 0.78),
    },
  ]
}

// Whole pixels, so the four doors meet exactly.
export function findCutsToLight({ width, height }: SceneScreen): Cut[] {
  const cross = findCross({ width, height })

  return [
    { from: { x: cross.x, y: 0 }, to: { x: cross.x, y: height } },
    { from: { x: 0, y: cross.y }, to: { x: width, y: cross.y } },
  ]
}

function findCross({ width, height }: Pick<SceneScreen, 'width' | 'height'>) {
  return { x: Math.round(width * 0.42), y: Math.round(height * 0.46) }
}

// Four pieces of the old page, from the back to the front.
export function listFallingPieces(screen: SceneScreen): FallingPiece[] {
  const { width, height } = screen
  const [upper, lower, across] = findCutsToDark(screen)

  if (upper == null || lower == null || across == null) {
    return []
  }

  const slide = Math.min(width, height) * 0.045

  return [
    {
      outline: [
        lower.from,
        lower.to,
        { x: width, y: height },
        { x: 0, y: height },
      ],
      phoneCut: {
        kind: 'line',
        through: lower.from,
        arrow: findArrow(lower, 1),
      },
      slidesTo: { x: -slide * 0.3, y: slide },
      slidesAt: 1.3,
      fallsAt: 1.38,
      goneAt: 1.86,
      spin: -7,
      shadow: 0.11,
    },
    {
      outline: [lower.from, across.from, across.to, upper.from],
      phoneCut: findOvalInside(lower.from, across.from, across.to, upper.from),
      slidesTo: { x: -slide * 0.7, y: slide * 0.3 },
      slidesAt: 1.36,
      fallsAt: 1.84,
      goneAt: 2.22,
      spin: -11,
      shadow: 0.08,
    },
    {
      outline: [across.from, lower.to, upper.to, across.to],
      phoneCut: findOvalInside(across.from, lower.to, upper.to, across.to),
      slidesTo: { x: slide, y: slide * 0.4 },
      slidesAt: 1.33,
      fallsAt: 1.46,
      goneAt: 1.94,
      spin: 12,
      shadow: 0.05,
    },
    {
      outline: [{ x: 0, y: 0 }, { x: width, y: 0 }, upper.to, upper.from],
      phoneCut: {
        kind: 'line',
        through: upper.from,
        arrow: findArrow(upper, -1),
      },
      slidesTo: { x: -slide * 1.2, y: slide * 0.4 },
      slidesAt: 1.4,
      fallsAt: 1.58,
      goneAt: 2.1,
      spin: -9,
      shadow: 0,
    },
  ]
}

export function dropPiece(
  piece: FallingPiece,
  seconds: number,
  { height }: SceneScreen,
): PagePiece {
  const { outline, phoneCut, slidesTo, slidesAt, fallsAt, goneAt } = piece
  const slid = slowDown(readShare(seconds, slidesAt, slidesAt + SLIDE_SECONDS))
  const fallen = readShare(seconds, fallsAt, goneAt) ** 2

  const board: PageBoard = {
    kind: 'board',
    pin: findMiddle(outline),
    x: slidesTo.x * (slid + fallen * 2.4),
    y: slidesTo.y * slid + fallen * height * 1.6,
    angle: piece.spin * (slid * 0.08 + fallen),
    lean: -34 * fallen,
  }

  return {
    page: 'old',
    cut: { kind: 'cut', outline, phoneCut },
    board,
    shade: piece.shadow * slid + 0.1 * fallen,
  }
}

// Four doors on the two sides of the screen. The upper ones open first.
export function listDoors({ width, height }: SceneScreen): Door[] {
  const cross = findCross({ width, height })
  const upper = { top: 0, height: cross.y }
  const lower = { top: cross.y, height: height - cross.y }
  const left = { left: 0, width: cross.x }
  const right = { left: cross.x, width: width - cross.x }

  return [
    {
      box: { ...left, ...upper },
      hinge: 'left',
      opensAt: 1.41,
      openAt: 1.86,
    },
    {
      box: { ...right, ...upper },
      hinge: 'right',
      opensAt: 1.44,
      openAt: 1.9,
    },
    {
      box: { ...left, ...lower },
      hinge: 'left',
      opensAt: 1.5,
      openAt: 1.95,
    },
    {
      box: { ...right, ...lower },
      hinge: 'right',
      opensAt: 1.53,
      openAt: 1.99,
    },
  ]
}

export function openDoor(
  { box, hinge, opensAt, openAt }: Door,
  seconds: number,
  screen: SceneScreen,
): PagePiece {
  const { left, top, width, height } = box
  const right = left + width
  const bottom = top + height
  const opened = smoothen(readShare(seconds, opensAt, openAt)) ** 1.15
  let hingeX = left
  let turn = 90 * opened

  if (hinge == 'right') {
    hingeX = right
    turn = -90 * opened
  }

  return {
    page: 'old',
    cut: {
      kind: 'cut',
      outline: [
        { x: left, y: top },
        { x: right, y: top },
        { x: right, y: bottom },
        { x: left, y: bottom },
      ],
      phoneCut: { kind: 'box', box },
    },
    board: {
      kind: 'board',
      pin: { x: hingeX, y: screen.height / 2 },
      x: 0,
      y: 0,
      angle: 0,
      lean: 0,
      turn,
      viewingDistance: Math.max(screen.width * 1.3, 900),
    },
    shade: 0.5 * opened,
  }
}

export function isInside(outline: Point[], { x, y }: Point): boolean {
  const sides = outline.map(function readSide(corner, order) {
    const next = outline[(order + 1) % outline.length] ?? corner

    return Math.sign(
      (next.x - corner.x) * (y - corner.y) -
        (next.y - corner.y) * (x - corner.x),
    )
  })

  const isLeftOfAll = sides.every(function isLeft(side) {
    return side >= 0
  })
  const isRightOfAll = sides.every(function isRight(side) {
    return side <= 0
  })

  return isLeftOfAll || isRightOfAll
}

function findMiddle(outline: Point[]): Point {
  let sumX = 0
  let sumY = 0

  for (const corner of outline) {
    sumX += corner.x
    sumY += corner.y
  }

  return { x: sumX / outline.length, y: sumY / outline.length }
}

// Stands upright on a cut: 1 points down, -1 up.
function findArrow({ from, to }: Cut, side: number): Point {
  const length = Math.hypot(to.x - from.x, to.y - from.y)

  return {
    x: (-(to.y - from.y) / length) * side,
    y: ((to.x - from.x) / length) * side,
  }
}

// A phone can't cut four sides at once. An oval in the piece shows the page, and
// the corners around it are plain.
function findOvalInside(...corners: [Point, Point, Point, Point]) {
  const [lowerLeft, lowerRight, upperRight, upperLeft] = corners
  const left = mixPoints(lowerLeft, upperLeft, 0.5)
  const right = mixPoints(lowerRight, upperRight, 0.5)
  const leftHeight = lowerLeft.y - upperLeft.y
  const rightHeight = lowerRight.y - upperRight.y

  return {
    kind: 'oval',
    middle: mixPoints(left, right, 0.5),
    radiusAlong: Math.hypot(right.x - left.x, right.y - left.y) / 2,
    radiusAcross: mix(leftHeight, rightHeight, 0.35) / 2,
    turn: (Math.atan2(right.y - left.y, right.x - left.x) * 180) / Math.PI,
  } as const
}

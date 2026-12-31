import { keepBetween } from '../device/keep-between'
import { type Eye, type PointInSpace, seePoint, toRadians } from './scene-depth'
import { drawLine, mix, mixPoints, readShare, round } from './scene-motion'
import { type Box, drawPolygon, type Point } from './spread-outlines'
import type { SceneGradient, SceneShape } from './theme-scene/theme-scene'

type FoldDirection = 'up' | 'right'

// A sheet that is being folded in half. At 0 degrees it lies open, at 180 the
// moving half lies on the resting one.
export interface FoldedSheet {
  goes: FoldDirection
  angle: number
  resting: Box
  moving: Box
  // How many sheets of paper lie on each other in each half.
  layers: number
}

export interface PaperView {
  eye: Eye
  // For a button in the lower half the same folds go down instead of up.
  isUpsideDown: boolean
}

// The corners of the moving half, one after another.
interface MovingCorners {
  hingeStart: Point
  hingeEnd: Point
  freeEnd: Point
  freeStart: Point
}

// All tones of the paper are the design's own, so the letter fits every theme.
const PAPER = 'page'
const PAPER_IN_SHADOW = 'rim'
const EDGE_IN_SHADE = 'rim'
const EDGE_IN_LIGHT = 'page'
const CREASE = 'ink'

// The way to the light: from below, from the left, and in front of the paper. So
// every half is lit on its back as it rises, and throws its shadow ahead.
const LIGHT = { x: -0.4, y: 0.4, z: 0.85 }
const LIGHT_FROM_EVERYWHERE = 0.6

// Along the crease the paper is round, not sharp.
const ROUND_CREASE = 9
const MOST_BENDING_SHADE = 0.3
const LAYER_THICKNESS = 0.55
const MOST_SHOWN_LAYERS = 8
export const PILE_THICKNESS = LAYER_THICKNESS * MOST_SHOWN_LAYERS

const PAGE_SHADOW_DEPTH = 0.24
const PAGE_SHADOW_LAYERS = 24

// The shadow of the small letter: thin layers, further apart the higher it flies.
const SHADOW_REACHES = [0.5, 0.65, 0.8, 0.95, 1.1, 1.25, 1.4]
const SHADOW_LAYER = 0.045

export function findRestingHalf(box: Box, goes: FoldDirection): Box {
  if (goes == 'up') {
    return { ...box, height: box.height / 2 }
  }

  const width = box.width / 2

  return { ...box, left: box.left + width, width }
}

export function findMovingHalf(box: Box, goes: FoldDirection): Box {
  if (goes == 'up') {
    const height = box.height / 2

    return { ...box, top: box.top + height, height }
  }

  return { ...box, width: box.width / 2 }
}

// Where a place of the moving half is in space. "above" is measured from the side
// that was seen while the sheet lay open.
export function liftPoint(
  { goes, angle, moving }: Pick<FoldedSheet, 'goes' | 'angle' | 'moving'>,
  { x, y }: Point,
  above = 0,
): PointInSpace {
  const across = Math.cos(toRadians(angle))
  const upwards = Math.sin(toRadians(angle))

  if (goes == 'up') {
    const hinge = moving.top
    const fromHinge = y - hinge

    return {
      x,
      y: hinge + fromHinge * across - above * upwards,
      z: fromHinge * upwards + above * across,
    }
  }

  const hinge = moving.left + moving.width
  const fromHinge = hinge - x

  return {
    x: hinge - fromHinge * across + above * upwards,
    y,
    z: fromHinge * upwards + above * across,
  }
}

export function seePaper(view: PaperView, point: PointInSpace): Point {
  const { x, y } = seePoint(view.eye, point)

  if (view.isUpsideDown) {
    return { x, y: view.eye.y * 2 - y }
  }

  return { x, y }
}

function drawOnView(view: PaperView, points: PointInSpace[]): string {
  return drawPolygon(
    points.map(function see(point) {
      return seePaper(view, point)
    }),
  )
}

function listCorners({ left, top, width, height }: Box): PointInSpace[] {
  const right = left + width
  const bottom = top + height

  return [
    { x: left, y: top, z: 0 },
    { x: right, y: top, z: 0 },
    { x: right, y: bottom, z: 0 },
    { x: left, y: bottom, z: 0 },
  ]
}

function findMovingCorners({ goes, moving }: FoldedSheet): MovingCorners {
  const { left, top, width, height } = moving
  const right = left + width
  const bottom = top + height

  if (goes == 'up') {
    return {
      hingeStart: { x: left, y: top },
      hingeEnd: { x: right, y: top },
      freeEnd: { x: right, y: bottom },
      freeStart: { x: left, y: bottom },
    }
  }

  return {
    hingeStart: { x: right, y: top },
    hingeEnd: { x: right, y: bottom },
    freeEnd: { x: left, y: bottom },
    freeStart: { x: left, y: top },
  }
}

// How much light falls on a half that stands at this angle. 1 is flat paper.
export function readPaperLight(
  goes: FoldDirection,
  angle: number,
  isBackSeen: boolean,
): number {
  const across = Math.cos(toRadians(angle))
  const upwards = Math.sin(toRadians(angle))
  let fromLight = LIGHT.z * across + LIGHT.x * upwards

  if (goes == 'up') {
    fromLight = LIGHT.z * across - LIGHT.y * upwards
  }

  if (isBackSeen) {
    fromLight = -fromLight
  }

  const direct = Math.max(fromLight / LIGHT.z, 0)

  return mix(direct, 1, LIGHT_FROM_EVERYWHERE)
}

// A thin layer of ink over the paper. Flat paper has a little of it too, so that
// paper turned towards the light is still brighter.
function drawShadeOnPaper(path: string, light: number): SceneShape {
  let opacity = mix(0.42, 0.03, readShare(light, 0.4, 1))

  if (light > 1) {
    opacity = mix(0.03, 0, readShare(light, 1, 1.12))
  }

  return { path, fill: 'ink', opacity: round(opacity) }
}

// In perspective the back can be seen a little before or after 90 degrees.
export function isBackOfMovingHalfSeen(
  sheet: FoldedSheet,
  { eye }: PaperView,
): boolean {
  const { hingeStart, hingeEnd, freeEnd } = findMovingCorners(sheet)
  const seenEnd = seePoint(eye, liftPoint(sheet, freeEnd))

  const alongHinge = {
    x: hingeEnd.x - hingeStart.x,
    y: hingeEnd.y - hingeStart.y,
  }
  const toFreeEdge = { x: seenEnd.x - hingeEnd.x, y: seenEnd.y - hingeEnd.y }

  return alongHinge.x * toFreeEdge.y - alongHinge.y * toFreeEdge.x < 0
}

// The pile that lies still: the edges of its sheets look out towards the eye.
export function drawRestingPile(
  sheet: FoldedSheet,
  view: PaperView,
): SceneShape[] {
  const { goes, resting, layers } = sheet
  const thickness = Math.min(layers, MOST_SHOWN_LAYERS)
  const { left, top, width, height } = resting
  const right = left + width

  const edges = [...Array(thickness).keys()].map(function drawEdge(place) {
    const layer = thickness - place
    const below = layer * LAYER_THICKNESS
    let fill: SceneShape['fill'] = EDGE_IN_LIGHT

    if (layer % 2 == 1) {
      fill = EDGE_IN_SHADE
    }

    const shifted = { left: left - below, top: top + below, width, height }

    return { path: drawOnView(view, listCorners(shifted)), fill }
  })

  const face = drawOnView(view, listCorners(resting))
  const { fullUntil, goneAt } = measureShadow(sheet)

  // The whole way from the crease to the other edge.
  let crease = { x: left, y: top }
  let farEdge = { x: right, y: top }

  if (goes == 'up') {
    crease = { x: left, y: top + height }
    farEdge = { x: left, y: top }
  }

  // The colors only change where the shadow gets softer, and stay the same before
  // and after it.
  const shadowFull = mixPoints(crease, farEdge, fullUntil)
  const shadowGone = mixPoints(crease, farEdge, goneAt)

  const fill: SceneGradient = {
    from: seePaper(view, { ...shadowFull, z: 0 }),
    to: seePaper(view, { ...shadowGone, z: 0 }),
    stops: [
      { offset: 0, color: PAPER_IN_SHADOW },
      { offset: 0.65, color: 'fill' },
      { offset: 1, color: PAPER },
    ],
  }

  return [...edges, { path: face, fill }, drawShadeOnPaper(face, 1)]
}

// Where the shadow of the moving half ends on the resting one, in parts of its
// length from the crease. The higher the free edge, the further it reaches and
// the softer it ends.
function measureShadow({ goes, angle }: FoldedSheet) {
  const across = Math.cos(toRadians(angle))
  const height = Math.sin(toRadians(angle))
  let lightAcross = -LIGHT.x

  if (goes == 'up') {
    lightAcross = LIGHT.y
  }

  const end = (height * lightAcross) / LIGHT.z - across
  const softness = 0.05 + height * 0.3

  return { fullUntil: end - softness, goneAt: end + softness }
}

// On the printed page, whose colors aren't known here: many thin layers instead of
// a color that fades out, because phones can't fade a color.
export function drawShadowOnPage(
  sheet: FoldedSheet,
  view: PaperView,
): SceneShape[] {
  const { left, top, width, height } = sheet.resting
  const { fullUntil, goneAt } = measureShadow(sheet)
  const layers = [...Array(PAGE_SHADOW_LAYERS).keys()]

  return layers.flatMap(function drawLayer(layer): SceneShape[] {
    const share = (layer + 0.5) / PAGE_SHADOW_LAYERS
    const reach = keepBetween(mix(fullUntil, goneAt, share), 0, 1) * height

    if (reach == 0) {
      return []
    }

    const shadow = { left, top: top + height - reach, width, height: reach }

    return [
      {
        path: drawOnView(view, listCorners(shadow)),
        fill: '#000000',
        opacity: PAGE_SHADOW_DEPTH / PAGE_SHADOW_LAYERS,
      },
    ]
  })
}

// The half in the air. Its light changes a little from the round crease to the
// edge, because paper that moves is never quite straight.
export function drawMovingHalf(
  sheet: FoldedSheet,
  view: PaperView,
): SceneShape[] {
  const { goes, angle, moving, layers } = sheet
  const { hingeStart, hingeEnd, freeEnd, freeStart } = findMovingCorners(sheet)
  const isBackSeen = isBackOfMovingHalfSeen(sheet, view)
  const thickness = Math.min(layers, MOST_SHOWN_LAYERS) * LAYER_THICKNESS
  let otherSide = -thickness

  if (isBackSeen) {
    otherSide = thickness
  }

  const faceCorners = [hingeStart, hingeEnd, freeEnd, freeStart].map(
    function lift(corner) {
      return liftPoint(sheet, corner)
    },
  )
  const edge = [
    liftPoint(sheet, freeEnd),
    liftPoint(sheet, freeStart),
    liftPoint(sheet, freeStart, otherSide),
    liftPoint(sheet, freeEnd, otherSide),
  ]

  let length = moving.width

  if (goes == 'up') {
    length = moving.height
  }

  // Straight away from the crease, also when the half is seen from the side.
  const crease = seePaper(view, liftPoint(sheet, hingeStart))
  const freeEdge = seePaper(view, liftPoint(sheet, freeStart))

  if (goes == 'up') {
    freeEdge.x = crease.x
  } else {
    freeEdge.y = crease.y
  }

  const roundPart = keepBetween(ROUND_CREASE / length, 0.02, 0.3)
  const bending = Math.sin(toRadians(angle))
  const face = drawOnView(view, faceCorners)

  return [
    { path: drawOnView(view, edge), fill: EDGE_IN_SHADE },
    { path: face, fill: PAPER },
    {
      path: face,
      fill: {
        from: crease,
        to: freeEdge,
        stops: [
          { offset: 0, color: PAPER },
          { offset: round(roundPart), color: PAPER_IN_SHADOW },
          { offset: 1, color: PAPER },
        ],
      },
      opacity: round(bending * MOST_BENDING_SHADE),
    },
    drawShadeOnPaper(face, readPaperLight(goes, angle, isBackSeen)),
  ]
}

// Fine lines where the sheet was folded before.
export function drawCreases({
  sheet,
  whole,
  view,
  strength,
}: {
  sheet: FoldedSheet
  whole: Box
  view: PaperView
  strength: number
}): { onRestingHalf: SceneShape[]; onMovingHalf: SceneShape[] } {
  if (strength <= 0) {
    return { onRestingHalf: [], onMovingHalf: [] }
  }

  const { hingeStart, hingeEnd } = findMovingCorners(sheet)

  const restingLines = [
    drawLine([
      seePaper(view, { ...hingeStart, z: 0 }),
      seePaper(view, { ...hingeEnd, z: 0 }),
    ]),
    ...drawLinesInHalf(sheet.resting, whole, function stay(point) {
      return seePaper(view, { ...point, z: 0 })
    }),
  ]
  const movingLines = drawLinesInHalf(
    sheet.moving,
    whole,
    function lift(point) {
      return seePaper(view, liftPoint(sheet, point))
    },
  )

  return {
    onRestingHalf: drawFineCrease(restingLines, strength),
    onMovingHalf: drawFineCrease(movingLines, strength),
  }
}

// A hair line, and the soft hollow around it.
function drawFineCrease(lines: string[], strength: number): SceneShape[] {
  if (lines.length == 0) {
    return []
  }

  const path = lines.join('')

  return [
    {
      path,
      stroke: '#000000',
      strokeWidth: 5,
      opacity: round(strength * 0.035),
    },
    { path, stroke: CREASE, strokeWidth: 1, opacity: round(strength * 0.17) },
  ]
}

function drawLinesInHalf(
  half: Box,
  whole: Box,
  see: (point: Point) => Point,
): string[] {
  const right = half.left + half.width
  const bottom = half.top + half.height
  const quarters = [0.25, 0.5, 0.75]

  const upright = quarters
    .map(function placeUpright(quarter) {
      return whole.left + whole.width * quarter
    })
    .filter(function isInside(x) {
      return x > half.left && x < right
    })
    .map(function drawUpright(x) {
      return drawLine([see({ x, y: half.top }), see({ x, y: bottom })])
    })

  const level = quarters
    .map(function placeLevel(quarter) {
      return whole.top + whole.height * quarter
    })
    .filter(function isInside(y) {
      return y > half.top && y < bottom
    })
    .map(function drawLevel(y) {
      return drawLine([see({ x: half.left, y }), see({ x: right, y })])
    })

  return [...upright, ...level]
}

export interface SmallLetter {
  middle: Point
  width: number
  height: number
  tilt: number
  thickness: number
  // How far it flies above the button.
  above: number
  // The slot, which hides everything below it.
  hiddenBelow: number | null
  // Down or up, where the edges of the sheets look out.
  edgeDown: number
}

// The sheet once it's folded small. It gets smaller on its way, and its edges
// thinner.
export function drawSmallLetter(letter: SmallLetter): SceneShape[] {
  const { middle, width, height, tilt, thickness } = letter
  const { above, edgeDown, hiddenBelow } = letter
  const angle = toRadians(tilt)

  function place(x: number, y: number): Point {
    return {
      x: middle.x + x * Math.cos(angle) - y * Math.sin(angle),
      y: middle.y + x * Math.sin(angle) + y * Math.cos(angle),
    }
  }

  function drawSheet(shift: Point): string {
    const corners = [
      place(-width / 2, -height / 2),
      place(width / 2, -height / 2),
      place(width / 2, height / 2),
      place(-width / 2, height / 2),
    ]

    return drawPolygon(
      corners.map(function move({ x, y }) {
        return { x: x + shift.x, y: y + shift.y }
      }),
    )
  }

  const shadow = SHADOW_REACHES.map(function drawLayer(reach) {
    const away = 2 + above * reach

    return {
      path: drawSheet({ x: away, y: away }),
      fill: '#000000' as const,
      opacity: SHADOW_LAYER,
    }
  })

  const edges = [1, 0.75, 0.5, 0.25].map(function drawEdge(share, layer) {
    let fill: SceneShape['fill'] = EDGE_IN_SHADE

    if (layer % 2 == 1) {
      fill = EDGE_IN_LIGHT
    }

    const below = thickness * share

    return { path: drawSheet({ x: -below, y: below * edgeDown }), fill }
  })

  const face = drawSheet({ x: 0, y: 0 })
  const crease = drawLine([place(-width / 2, 0), place(width / 2, 0)])

  const shapes: SceneShape[] = [
    ...shadow,
    ...edges,
    {
      path: face,
      fill: {
        from: place(-width / 2, -height / 2),
        to: place(width / 2, height / 2),
        stops: [
          { offset: 0, color: PAPER },
          { offset: 1, color: 'fill' },
        ],
      },
    },
    drawShadeOnPaper(face, 1 + above * 0.012),
    { path: crease, stroke: CREASE, strokeWidth: 0.75, opacity: 0.2 },
  ]

  if (hiddenBelow == null) {
    return shapes
  }

  const farthest = width + height
  const clip = {
    left: middle.x - farthest,
    top: hiddenBelow - farthest * 2,
    width: farthest * 2,
    height: farthest * 2,
  }

  return shapes.map(function hideInSlot(shape) {
    return { ...shape, clip }
  })
}

import { keepBetween } from '../device/keep-between'
import { drawOval, mix, mixPoints, round, writePoint } from './scene-motion'
import type { Point } from './spread-outlines'
import type {
  SceneColor,
  SceneScreen,
  SceneShape,
} from './theme-scene/theme-scene'

interface TaperedLimb {
  // From the shoulder to the tip.
  middleLine: readonly Point[]
  startWidth: number
  endWidth: number
}

interface Eye extends Point {
  size: number
  look: Point
  // 0 is closed, 1 open, more is surprised.
  open: number
  ink: SceneColor
  glint: SceneColor
}

export interface Figure extends Point {
  size: number
  // In degrees.
  lean: number
  wide: number
  high: number
}

const FIGURE_SIZE_ON_PHONE = 1.3

// On a phone every line is 1.5 wide once the figure has its size.
export const FIGURE_LINE = 1.5 / FIGURE_SIZE_ON_PHONE
const HALF_CLOSED = 0.35

// An arm or a flipper that gets thinner towards its round tip. The shoulder
// stays open, because the body lies over it.
export function drawTaperedLimb({
  middleLine,
  startWidth,
  endWidth,
}: TaperedLimb): string {
  const lastPlace = middleLine.length - 1

  const sides = middleLine.map(function findSides(point, place) {
    const before = middleLine[place - 1] ?? point
    const after = middleLine[place + 1] ?? point
    const length = Math.hypot(after.x - before.x, after.y - before.y) || 1
    const halfWidth = mix(startWidth, endWidth, place / lastPlace) / 2
    const across = {
      x: (-(after.y - before.y) / length) * halfWidth,
      y: ((after.x - before.x) / length) * halfWidth,
    }

    return {
      left: { x: point.x + across.x, y: point.y + across.y },
      right: { x: point.x - across.x, y: point.y - across.y },
    }
  })

  const leftSide = sides.map(function readLeft(side) {
    return side.left
  })
  const rightSide = sides
    .map(function readRight(side) {
      return side.right
    })
    .reverse()

  const [shoulder] = leftSide
  const [tip] = rightSide

  if (shoulder == null || tip == null) {
    return ''
  }

  const roundTip = `A${round(endWidth / 2)} ${round(endWidth / 2)} 0 0 0 ${writePoint(tip)}`

  return [
    `M${writePoint(shoulder)}`,
    drawSoftLine(leftSide),
    roundTip,
    drawSoftLine(rightSide),
  ].join('')
}

// The line runs through the middles between the points, so no point is a corner.
function drawSoftLine(points: readonly Point[]): string {
  const bends = points.slice(1, -1).map(function bendTowards(point, place) {
    const nextPoint = points[place + 2] ?? point

    return `Q${writePoint(point)} ${writePoint(mixPoints(point, nextPoint, 0.5))}`
  })
  const lastPoint = points.at(-1) ?? { x: 0, y: 0 }

  return `${bends.join('')}L${writePoint(lastPoint)}`
}

// A closed eye is a friendly arc.
export function drawEye(eye: Eye): SceneShape[] {
  const { x, y, size, look, open, ink, glint } = eye

  if (open < HALF_CLOSED) {
    const left = writePoint({ x: x - size, y: y + 0.6 })
    const top = writePoint({ x, y: y - size * 1.1 })
    const right = writePoint({ x: x + size, y: y + 0.6 })

    return [
      {
        path: `M${left}Q${top} ${right}`,
        stroke: ink,
        strokeWidth: FIGURE_LINE,
      },
    ]
  }

  const opened = Math.min(open, 1)
  const high = size * 1.2 * Math.min(open, 1.3)
  const glintRadius = size * 0.4 * opened
  const glintPlace = {
    x: x + look.x * size * 0.42,
    y: y + (look.y * 0.45 - 0.25) * size * opened,
  }

  return [
    { path: drawOval({ x, y }, size, high), fill: ink },
    { path: drawOval(glintPlace, glintRadius, glintRadius), fill: glint },
  ]
}

// Everybody is drawn standing at 0 0, looking up the screen.
export function placeFigure(
  shapes: readonly SceneShape[],
  { x, y, size, lean, wide, high }: Figure,
): SceneShape[] {
  const scale = `${round(size * wide)} ${round(size * high)}`
  const transform = `translate(${writePoint({ x, y })}) rotate(${round(lean)}) scale(${scale})`

  return shapes.map(function placeShape(shape) {
    return { ...shape, transform }
  })
}

// The place on the screen, as the figure itself sees it.
export function findInFigure(
  place: Point,
  { x, y, size, lean, wide, high }: Figure,
): Point {
  const angle = (-lean * Math.PI) / 180
  const across = place.x - x
  const down = place.y - y

  return {
    x: (across * Math.cos(angle) - down * Math.sin(angle)) / (size * wide),
    y: (across * Math.sin(angle) + down * Math.cos(angle)) / (size * high),
  }
}

// One rule for all scenes: where there is a lot of page to move, the figures and
// their lines are larger. 1 on a phone, 1.45 on a wide page.
export function findDrawingSize({ width, height }: SceneScreen): number {
  return keepBetween(Math.hypot(width, height) / 1000, 1, 1.45)
}

// For figures that are drawn about 66 high. On a phone they stand 86 high.
export function findFigureSize(screen: SceneScreen): number {
  return FIGURE_SIZE_ON_PHONE * findDrawingSize(screen)
}

// Thin bones and strings get an edge in the color of the page, like a sticker,
// so they are seen on pictures and on dark cards too.
export function drawStickerEdge(
  shapes: readonly SceneShape[],
  edgeWidth: number,
): SceneShape[] {
  return shapes.map(function drawEdge(shape) {
    return {
      ...shape,
      fill: 'none',
      stroke: 'page',
      strokeWidth: (shape.strokeWidth ?? 0) + edgeWidth * 2,
    }
  })
}

// A figure looks out above the button. Without room up there it hangs below.
export function findStandingHeight({
  button,
  standsAt,
  figureHeight,
}: {
  button: Point
  standsAt: number
  figureHeight: number
}): number {
  const hasRoomAbove = button.y + standsAt - figureHeight > 0

  if (hasRoomAbove) {
    return standsAt
  }

  return figureHeight + BELOW_BUTTON
}

const BELOW_BUTTON = 22

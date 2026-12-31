import { FULL_TURN } from '../motion/angles'

export interface Point {
  x: number
  y: number
}

export interface Box {
  left: number
  top: number
  width: number
  height: number
}

export interface Disc extends Point {
  radius: number
}

interface RoundedBox extends Box {
  corner: number
}

// How far a curve's handle stands from its end, so that four curves make a circle.
const CIRCLE_HANDLE = 0.5523

// All outlines run clockwise and only holes run the other way, so where outlines
// overlap they join, and a hole takes away.
export function drawPolygon(points: readonly Point[]): string {
  const corners = points.map(writePoint)

  return `M${corners.join('L')}Z`
}

export function drawBox(box: Box): string {
  return drawPolygon(listCorners(box))
}

export function listCorners({ left, top, width, height }: Box): Point[] {
  const right = left + width
  const bottom = top + height

  return [
    { x: left, y: top },
    { x: right, y: top },
    { x: right, y: bottom },
    { x: left, y: bottom },
  ]
}

export function drawBoxes(boxes: readonly Box[]): string {
  return boxes.map(drawBox).join('')
}

export function drawDisc({ x, y, radius }: Disc): string {
  return drawRoundedBox({
    left: x - radius,
    top: y - radius,
    width: radius * 2,
    height: radius * 2,
    corner: radius,
  })
}

export function drawDiscHole({ x, y, radius }: Disc): string {
  const handle = radius * CIRCLE_HANDLE
  const start = writePoint({ x, y: y - radius })

  const curves = [
    drawCurve(
      { x: x - handle, y: y - radius },
      { x: x - radius, y: y - handle },
      { x: x - radius, y },
    ),
    drawCurve(
      { x: x - radius, y: y + handle },
      { x: x - handle, y: y + radius },
      { x, y: y + radius },
    ),
    drawCurve(
      { x: x + handle, y: y + radius },
      { x: x + radius, y: y + handle },
      { x: x + radius, y },
    ),
    drawCurve(
      { x: x + radius, y: y - handle },
      { x: x + handle, y: y - radius },
      { x, y: y - radius },
    ),
  ]

  return `M${start}${curves.join('')}Z`
}

export function drawRoundedBox({
  left,
  top,
  width,
  height,
  corner,
}: RoundedBox): string {
  const right = left + width
  const bottom = top + height
  const handle = corner * (1 - CIRCLE_HANDLE)

  return [
    `M${writePoint({ x: left + corner, y: top })}`,
    `L${writePoint({ x: right - corner, y: top })}`,
    drawCurve(
      { x: right - handle, y: top },
      { x: right, y: top + handle },
      { x: right, y: top + corner },
    ),
    `L${writePoint({ x: right, y: bottom - corner })}`,
    drawCurve(
      { x: right, y: bottom - handle },
      { x: right - handle, y: bottom },
      { x: right - corner, y: bottom },
    ),
    `L${writePoint({ x: left + corner, y: bottom })}`,
    drawCurve(
      { x: left + handle, y: bottom },
      { x: left, y: bottom - handle },
      { x: left, y: bottom - corner },
    ),
    `L${writePoint({ x: left, y: top + corner })}`,
    drawCurve(
      { x: left, y: top + handle },
      { x: left + handle, y: top },
      { x: left + corner, y: top },
    ),
    'Z',
  ].join('')
}

// Turns are counted like a clock: 0 is up, a quarter is to the right.
export function placeOnCircle({ x, y, radius }: Disc, turn: number): Point {
  const angle = turn * FULL_TURN

  return {
    x: x + Math.sin(angle) * radius,
    y: y - Math.cos(angle) * radius,
  }
}

function drawCurve(firstHandle: Point, secondHandle: Point, end: Point) {
  const points = [firstHandle, secondHandle, end].map(writePoint)

  return `C${points.join(' ')}`
}

function writePoint({ x, y }: Point): string {
  return `${roundToTenth(x)} ${roundToTenth(y)}`
}

function roundToTenth(length: number): number {
  return Math.round(length * 10) / 10
}

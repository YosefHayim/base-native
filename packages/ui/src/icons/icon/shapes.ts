import type { ColorToken } from '../../design/design/design'

// What every icon takes, however it is imported.
export interface DrawnIconProps {
  color?: ColorToken | string
  height?: number
  strokeWidth?: number
  width?: number
}

interface PathShape {
  d: string
  id: string
  kind: 'path'
}

export type Corner = readonly [x: number, y: number]

// A path of straight lines only. A phone can draw it without react-native-svg.
export interface StraightShape extends PathShape {
  lines: readonly (readonly Corner[])[]
}

interface CircleShape {
  cx: number
  cy: number
  id: string
  isFilled: boolean
  kind: 'circle'
  r: number
}

interface DotShape {
  cx: number
  cy: number
  id: string
  kind: 'dot'
}

interface BoxMeasures {
  corner: number
  height: number
  width: number
  x: number
  y: number
}

interface BoxShape extends BoxMeasures {
  id: string
  kind: 'box'
}

export type IconShape = PathShape | CircleShape | DotShape | BoxShape

export type IconDrawings = Record<string, readonly IconShape[]>

export const ICON_VIEW_BOX = '0 0 24 24'
export const ICON_STROKE_WIDTH = 1.5

export function line(d: string): IconShape {
  return { d, id: `line ${d}`, kind: 'path' }
}

// Each line goes from corner to corner. To close a shape, end on its first one.
export function straightLines(
  ...lines: readonly (readonly Corner[])[]
): StraightShape {
  const writtenLines = lines.map(function writeLine(corners) {
    const points = corners.map(function writePoint([x, y]) {
      return `${x} ${y}`
    })

    return `M${points.join('L')}`
  })
  const d = writtenLines.join('')

  return { d, id: `line ${d}`, kind: 'path', lines }
}

export function box(measures: BoxMeasures): IconShape {
  return { ...measures, id: `box ${measures.x} ${measures.y}`, kind: 'box' }
}

export function circle(cx: number, cy: number, r: number): IconShape {
  return {
    cx,
    cy,
    id: `circle ${cx} ${cy}`,
    isFilled: false,
    kind: 'circle',
    r,
  }
}

export function filledCircle(cx: number, cy: number, r: number): IconShape {
  return { cx, cy, id: `circle ${cx} ${cy}`, isFilled: true, kind: 'circle', r }
}

export function dot(cx: number, cy: number): IconShape {
  return { cx, cy, id: `dot ${cx} ${cy}`, kind: 'dot' }
}

export const fullCircle = circle(12, 12, 8.5)

export const crossingLine = line('M4.5 4.5l15 15')

interface PathShape {
  d: string
  id: string
  kind: 'path'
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

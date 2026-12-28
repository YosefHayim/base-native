import type { PageBrush } from './page-painting'

interface ScreenMatrix {
  a: number
  b: number
  c: number
  d: number
  e: number
  f: number
}

interface SignBox {
  x: number
  y: number
  width: number
  height: number
}

// An svg, or one shape in it.
export interface SignElement {
  localName: string
  children: Iterable<SignElement>
  getAttribute: (name: string) => string | null
  getScreenCTM: () => ScreenMatrix | null
  getBBox: () => SignBox
}

interface SignOutline {
  addPath?: never
}

declare const Path2D: new (path: string) => SignOutline

declare function getComputedStyle(part: SignElement): Record<string, string>

export function paintSign(sign: SignElement, brush: PageBrush) {
  for (const shape of sign.children) {
    const style = getComputedStyle(shape)
    const isHelper = UNSEEN_SHAPES.includes(shape.localName)

    if (isHelper == false && style['display'] != 'none') {
      brush.save()
      brush.globalAlpha *= readLength(style['opacity'], 1)
      paintShape(shape, style, brush)
      paintSign(shape, brush)
      brush.restore()
    }
  }
}

function paintShape(
  shape: SignElement,
  style: Record<string, string>,
  brush: PageBrush,
) {
  const path = writeShapePath(shape)
  const matrix = shape.getScreenCTM()

  if (path == null || matrix == null || style['visibility'] != 'visible') {
    return
  }

  const outline = new Path2D(path)
  const { fill = 'none', stroke = 'none' } = style
  const strength = brush.globalAlpha

  brush.save()
  brush.transform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f)

  if (isPlainColor(fill)) {
    brush.globalAlpha = strength * readLength(style['fillOpacity'], 1)
    brush.fillStyle = fill
    brush.fill(outline)
  }

  if (isPlainColor(stroke)) {
    brush.globalAlpha = strength * readLength(style['strokeOpacity'], 1)
    brush.strokeStyle = stroke
    brush.lineWidth = readLength(style['strokeWidth'], 1)
    brush.stroke(outline)
  }

  brush.restore()
}

function writeShapePath(shape: SignElement): string | null {
  switch (shape.localName) {
    case 'path':
      return shape.getAttribute('d')

    case 'polygon':
    case 'polyline':
      return `M${shape.getAttribute('points')}`

    case 'line': {
      const start = `${shape.getAttribute('x1')} ${shape.getAttribute('y1')}`
      const end = `${shape.getAttribute('x2')} ${shape.getAttribute('y2')}`

      return `M${start}L${end}`
    }

    case 'rect': {
      const { x, y, width, height } = shape.getBBox()

      return `M${x} ${y}h${width}v${height}h${-width}Z`
    }

    case 'circle':
    case 'ellipse': {
      const { x, y, width, height } = shape.getBBox()
      const size = `${width / 2} ${height / 2}`
      const middleY = y + height / 2

      return `M${x} ${middleY}a${size} 0 1 1 ${width} 0a${size} 0 1 1 ${-width} 0Z`
    }

    default:
      return null
  }
}

// '12px' is 12, and words such as 'normal' or 'auto' mean the usual length.
export function readLength(written: string | undefined, usual: number) {
  const length = Number.parseFloat(written ?? '')

  if (Number.isNaN(length)) {
    return usual
  }

  return length
}

// A canvas doesn't know the names of gradients.
function isPlainColor(color: string) {
  return color != 'none' && color.startsWith('url') == false
}

// They only help other shapes and are not on the page themselves.
const UNSEEN_SHAPES = [
  'defs',
  'clipPath',
  'mask',
  'pattern',
  'linearGradient',
  'radialGradient',
  'title',
  'style',
]

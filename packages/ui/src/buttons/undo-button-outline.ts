export type OutlineSide = 'left' | 'right'

export interface OutlineShape {
  width: number
  height: number
  cornerRadius: number
  lineWidth: number
}

// Half of the outline, from the middle of the lower edge up to the middle of the
// upper edge. The line lies fully inside the shape.
export function drawHalfOutline(
  shape: OutlineShape,
  side: OutlineSide,
): string {
  const inset = shape.lineWidth / 2
  const middle = shape.width / 2
  const top = inset
  const bottom = shape.height - inset
  const corner = readLineCorner(shape)

  if (side == 'left') {
    const left = inset

    return [
      `M${middle} ${bottom}`,
      `H${left + corner}`,
      `A${corner} ${corner} 0 0 1 ${left} ${bottom - corner}`,
      `V${top + corner}`,
      `A${corner} ${corner} 0 0 1 ${left + corner} ${top}`,
      `H${middle}`,
    ].join('')
  }

  const right = shape.width - inset

  return [
    `M${middle} ${bottom}`,
    `H${right - corner}`,
    `A${corner} ${corner} 0 0 0 ${right} ${bottom - corner}`,
    `V${top + corner}`,
    `A${corner} ${corner} 0 0 0 ${right - corner} ${top}`,
    `H${middle}`,
  ].join('')
}

export function readHalfOutlineLength(shape: OutlineShape): number {
  const corner = readLineCorner(shape)
  const lineBoxWidth = shape.width - shape.lineWidth
  const lineBoxHeight = shape.height - shape.lineWidth
  const straightAcross = lineBoxWidth - 2 * corner
  const straightDown = lineBoxHeight - 2 * corner
  const bothCorners = Math.PI * corner

  return straightAcross + straightDown + bothCorners
}

// A corner can't be rounder than half of the shorter side.
function readLineCorner(shape: OutlineShape): number {
  const shorterSide = Math.min(shape.width, shape.height)
  const roundestCorner = shorterSide / 2
  const outerCorner = Math.min(shape.cornerRadius, roundestCorner)
  const lineCorner = outerCorner - shape.lineWidth / 2

  return Math.max(lineCorner, 0)
}

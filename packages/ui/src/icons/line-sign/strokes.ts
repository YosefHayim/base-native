import type { ViewStyle } from 'react-native'

export interface Point {
  x: number
  y: number
}

export interface LineSignProps {
  // The line goes from corner to corner, on a square of 16 by 16, unless
  // squareSide says another side.
  corners: readonly Point[]
  squareSide?: number
  // Measured on the same square, so it grows with the size.
  thickness: number
  size: number
  color: string
}

interface Stroke {
  key: string
  look: ViewStyle
  // How the line lies, for a sign that is drawn line after line.
  angle: number
  length: number
}

const SQUARE_SIDE = 16

// One stroke between each corner and the next one.
export function listStrokes(sign: LineSignProps): Stroke[] {
  const starts = sign.corners.slice(0, -1)
  const ends = sign.corners.slice(1)

  return starts.map(function connectWithNext(start, position) {
    const end = ends[position] ?? start

    return {
      key: `${start.x} ${start.y} ${end.x} ${end.y}`,
      ...placeStroke(start, end, sign),
    }
  })
}

// The view lies flat with its middle halfway between the two corners, and is
// then turned around its middle.
function placeStroke(start: Point, end: Point, sign: LineSignProps) {
  const scale = sign.size / (sign.squareSide ?? SQUARE_SIDE)
  const thickness = sign.thickness * scale

  const width = (end.x - start.x) * scale
  const height = (end.y - start.y) * scale
  const middleX = start.x * scale + width / 2
  const middleY = start.y * scale + height / 2

  // The round ends stick out by half the thickness on both sides.
  const length = Math.hypot(width, height) + thickness
  const angle = Math.atan2(height, width)

  const look: ViewStyle = {
    position: 'absolute',
    left: middleX - length / 2,
    top: middleY - thickness / 2,
    width: length,
    height: thickness,
    borderRadius: thickness / 2,
    backgroundColor: sign.color,
    transform: [{ rotate: `${angle}rad` }],
  }

  return { look, angle, length }
}

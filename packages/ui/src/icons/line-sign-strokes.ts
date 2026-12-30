import type { ViewStyle } from 'react-native'

export interface Point {
  x: number
  y: number
}

export interface SignLook {
  color: string
  size?: number
  thickness?: number
}

interface Stroke {
  key: string
  look: ViewStyle
}

const SQUARE_SIDE = 16

// One stroke between each corner and the next one.
export function listStrokes(
  corners: readonly Point[],
  signLook: Required<SignLook>,
): Stroke[] {
  const starts = corners.slice(0, -1)
  const ends = corners.slice(1)

  return starts.map(function connectWithNext(start, position) {
    const end = ends[position] ?? start

    return {
      key: `${start.x} ${start.y} ${end.x} ${end.y}`,
      look: placeStroke(start, end, signLook),
    }
  })
}

// The view lies flat with its middle halfway between the two corners, and is
// then turned around its middle.
function placeStroke(
  start: Point,
  end: Point,
  { color, size, thickness }: Required<SignLook>,
): ViewStyle {
  const scale = size / SQUARE_SIDE
  const width = (end.x - start.x) * scale
  const height = (end.y - start.y) * scale

  const middleX = start.x * scale + width / 2
  const middleY = start.y * scale + height / 2

  // The round ends stick out by half the thickness on both sides.
  const length = Math.hypot(width, height) + thickness
  const angle = Math.atan2(height, width)

  return {
    position: 'absolute',
    left: middleX - length / 2,
    top: middleY - thickness / 2,
    width: length,
    height: thickness,
    borderRadius: thickness / 2,
    backgroundColor: color,
    transform: [{ rotate: `${angle}rad` }],
  }
}

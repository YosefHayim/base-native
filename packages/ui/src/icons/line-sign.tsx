import { View } from 'react-native'

import { listStrokes, type Point, type SignLook } from './line-sign-strokes'

interface LineSignProps extends SignLook {
  // The line goes from corner to corner, on a square of 16 by 16.
  corners: readonly Point[]
}

interface SignProps {
  color: string
}

const CHECK_CORNERS = [
  { x: 3.2, y: 8.4 },
  { x: 6.4, y: 11.6 },
  { x: 12.8, y: 4.4 },
]

const MINUS_CORNERS = [
  { x: 3.6, y: 8 },
  { x: 12.4, y: 8 },
]

export function CheckSign({ color }: SignProps) {
  return <LineSign color={color} corners={CHECK_CORNERS} />
}

export function MinusSign({ color }: SignProps) {
  return <LineSign color={color} corners={MINUS_CORNERS} />
}

// A sign made of straight lines. Each line is a thin view that is turned, so it
// needs no drawing library.
export function LineSign({
  corners,
  color,
  size = 16,
  thickness = 1.5,
}: LineSignProps) {
  const strokes = listStrokes(corners, { color, size, thickness })

  return (
    <View
      aria-hidden={true}
      style={[NEVER_MIRRORED, { width: size, height: size }]}
    >
      {strokes.map(function drawStroke({ key, look }) {
        return <View key={key} style={look} />
      })}
    </View>
  )
}

// Right to left would move the lines and not turn them, which breaks the sign.
const NEVER_MIRRORED = { direction: 'ltr' } as const

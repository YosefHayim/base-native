import { DrawingLineSign } from './drawing-line-sign'
import { LineSign } from './line-sign/line-sign'

interface SignProps {
  color: string
  size?: number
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

const CHEVRON_DOWN_CORNERS = [
  { x: 4.2, y: 6.2 },
  { x: 8, y: 10 },
  { x: 11.8, y: 6.2 },
]

const THICKNESS = 1.5

interface CheckSignProps extends SignProps {
  // Draws itself when it appears.
  isDrawnIn?: boolean
}

export function CheckSign({ color, size = 16, isDrawnIn }: CheckSignProps) {
  if (isDrawnIn) {
    return (
      <DrawingLineSign
        color={color}
        corners={CHECK_CORNERS}
        size={size}
        thickness={THICKNESS}
      />
    )
  }

  return (
    <LineSign
      color={color}
      corners={CHECK_CORNERS}
      size={size}
      thickness={THICKNESS}
    />
  )
}

export function MinusSign({ color, size = 16 }: SignProps) {
  return (
    <LineSign
      color={color}
      corners={MINUS_CORNERS}
      size={size}
      thickness={THICKNESS}
    />
  )
}

export function ChevronDownSign({ color, size = 16 }: SignProps) {
  return (
    <LineSign
      color={color}
      corners={CHEVRON_DOWN_CORNERS}
      size={size}
      thickness={THICKNESS}
    />
  )
}

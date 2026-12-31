import { G, Rect } from 'react-native-svg'
import { useDesign } from '../../design/design-provider'
import {
  readSeriesColor,
  readSeriesForm,
  SOFT_STRENGTH,
} from '../chart/series-look'

interface SquareMarkProps {
  // Which part it belongs to, or null while there is nothing to share.
  place: number | null
  color: string | undefined
  // Another part stands out.
  isBehind: boolean
  side: number
  x: number
  y: number
}

const CORNER = 3
const OUTLINE = 2
const BEHIND_STRENGTH = 0.22

// The four forms of the charts, and a quiet square for what comes after them.
const FORM_COUNT = 4
const QUIET_STRENGTH = 0.4

export function SquareMark({
  place,
  color,
  isBehind,
  side,
  x,
  y,
}: SquareMarkProps) {
  const design = useDesign()
  let strength = 1

  if (isBehind) {
    strength = BEHIND_STRENGTH
  }

  const wholeSquare = { x, y, width: side, height: side, rx: CORNER }
  const outlinedSquare = {
    x: x + OUTLINE / 2,
    y: y + OUTLINE / 2,
    width: side - OUTLINE,
    height: side - OUTLINE,
    rx: CORNER - OUTLINE / 2,
    strokeWidth: OUTLINE,
  }

  if (place == null) {
    return (
      <Rect
        {...outlinedSquare}
        fill="none"
        stroke={design.border}
        strokeWidth={1}
      />
    )
  }

  if (color != null) {
    return <Rect {...wholeSquare} fill={color} opacity={strength} />
  }

  if (place >= FORM_COUNT) {
    return (
      <Rect
        {...wholeSquare}
        fill={design.mutedForeground}
        opacity={strength * QUIET_STRENGTH}
      />
    )
  }

  const form = readSeriesForm(place)
  const ink = readSeriesColor(place, design)

  if (form == 'solid') {
    return <Rect {...wholeSquare} fill={ink} opacity={strength} />
  }

  return (
    <G opacity={strength}>
      <Rect {...outlinedSquare} fill="none" stroke={ink} />

      {form == 'soft' && (
        <Rect {...wholeSquare} fill={ink} opacity={SOFT_STRENGTH} />
      )}

      {form == 'striped' && (
        <Rect
          fill={ink}
          height={OUTLINE}
          width={side}
          x={x}
          y={y + (side - OUTLINE) / 2}
        />
      )}
    </G>
  )
}

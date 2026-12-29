import { Path, Rect } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { type DrawnBox, writeBox } from './chart-boxes'
import { CELL_GAP, placeMark, readMarkStrength } from './heat-map-scale'

interface HeatMarkProps {
  heat: number
  // How well it can be seen, from 0 to 1.
  strength: number
  cellWidth: number
  cellHeight: number
  center: { x: number; y: number }
}

interface HeatPlatesProps {
  // The middle of every cell that has a value.
  centers: readonly { x: number; y: number }[]
  cellWidth: number
  cellHeight: number
}

const OUTLINE = 1.5
const MOST_ROUND = 3
const PLATE_CORNER = 2.5

// The quiet cells below the marks. A cell without one has no value.
export function HeatPlates({
  centers,
  cellWidth,
  cellHeight,
}: HeatPlatesProps) {
  const design = useDesign()
  const width = cellWidth - CELL_GAP - PLATE_CORNER * 2
  const height = cellHeight - CELL_GAP - PLATE_CORNER * 2

  const boxes = centers.map(function writePlate({ x, y }) {
    return writeBox({ x: x - width / 2, y: y - height / 2, width, height })
  })

  // A thick line with round corners makes every box in one path round.
  return (
    <Path
      d={boxes.join(' ')}
      fill={design.accent}
      stroke={design.accent}
      strokeLinejoin="round"
      strokeWidth={PLATE_CORNER * 2}
    />
  )
}

export function HeatMark({
  heat,
  strength,
  cellWidth,
  cellHeight,
  center,
}: HeatMarkProps) {
  const design = useDesign()

  if (strength == 0) {
    return null
  }

  const box = placeMark({ heat, cellWidth, cellHeight, center })
  const corner = Math.min(MOST_ROUND, box.width / 4, box.height / 4)

  if (heat < 0) {
    return (
      <Rect
        {...insideOutline(box)}
        fill="none"
        opacity={strength}
        rx={corner}
        stroke={design.mutedForeground}
        strokeWidth={OUTLINE}
      />
    )
  }

  return (
    <Rect
      {...box}
      fill={design.primaryInk}
      opacity={strength * readMarkStrength(heat)}
      rx={corner}
    />
  )
}

// Hollow and solid marks of the same heat have the same size.
function insideOutline(box: DrawnBox): DrawnBox {
  return {
    x: box.x + OUTLINE / 2,
    y: box.y + OUTLINE / 2,
    width: Math.max(0, box.width - OUTLINE),
    height: Math.max(0, box.height - OUTLINE),
  }
}

import { Circle, G, Path, Rect, Svg } from 'react-native-svg'
import { design } from 'touchmade/design'
import type { IconShape } from 'touchmade/parts/icon-shapes'

import { docsColors } from '@/docs/theme/docs-colors'
import { readSign } from './all-signs'

export interface SignProps {
  // The page it leads to, such as "/components/button".
  href: string
  size: number
}

const LINE_WIDTH = 1.5
const DOT_RADIUS = 1.2

// On a phone nothing can point at a sign, so it stands still.
export function Sign({ href, size }: SignProps) {
  const { still, moving, isInFront } = readSign(href)

  let ground = 'none'

  if (isInFront) {
    ground = docsColors.surface
  }

  return (
    <Svg
      fill="none"
      height={size}
      stroke={design.mutedForeground}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={LINE_WIDTH}
      viewBox="0 0 24 24"
      width={size}
    >
      {still?.map(function drawStillShape(shape) {
        return <SignShape key={shape.id} shape={shape} />
      })}

      <G fill={ground}>
        {moving.map(function drawMovingShape(shape) {
          return <SignShape key={shape.id} shape={shape} />
        })}
      </G>
    </Svg>
  )
}

interface SignShapeProps {
  shape: IconShape
}

function SignShape({ shape }: SignShapeProps) {
  switch (shape.kind) {
    case 'path':
      return <Path d={shape.d} />

    case 'box':
      return (
        <Rect
          height={shape.height}
          rx={shape.corner}
          width={shape.width}
          x={shape.x}
          y={shape.y}
        />
      )

    case 'circle':
      return <Circle cx={shape.cx} cy={shape.cy} r={shape.r} />

    case 'dot':
      return (
        <Circle
          cx={shape.cx}
          cy={shape.cy}
          fill={design.mutedForeground}
          r={DOT_RADIUS}
          stroke="none"
        />
      )
  }
}

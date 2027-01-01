import type { IconShape } from 'touchmade/parts/icon-shapes'

import { readSign } from './all-signs'
import type { SignProps } from './sign'

const LINE_WIDTH = 1.5
const DOT_RADIUS = 1.2

const signLook = { display: 'block', flexShrink: 0, overflow: 'visible' }

// The link around it says when it moves: see sign-rules.ts.
export function Sign({ href, size }: SignProps) {
  const { still, moving, movement, isInFront } = readSign(href)

  return (
    <svg
      aria-hidden
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={LINE_WIDTH}
      style={signLook}
      viewBox="0 0 24 24"
      width={size}
    >
      {still?.map(function drawStillShape(shape) {
        return <SignShape key={shape.id} shape={shape} />
      })}

      <g
        data-in-front={isInFront}
        data-movement={movement.kind}
        style={{ transformOrigin: movement.center, ...movement.distance }}
      >
        {moving.map(function drawMovingShape(shape) {
          return <SignShape key={shape.id} shape={shape} />
        })}
      </g>
    </svg>
  )
}

interface SignShapeProps {
  shape: IconShape
}

function SignShape({ shape }: SignShapeProps) {
  switch (shape.kind) {
    case 'path':
      // One line of any length counts as 1, so all are drawn at one speed.
      return <path d={shape.d} pathLength={1} />

    case 'box':
      return (
        <rect
          height={shape.height}
          rx={shape.corner}
          width={shape.width}
          x={shape.x}
          y={shape.y}
        />
      )

    case 'circle':
      return <circle cx={shape.cx} cy={shape.cy} r={shape.r} />

    case 'dot':
      return (
        <circle
          cx={shape.cx}
          cy={shape.cy}
          fill="currentColor"
          r={DOT_RADIUS}
          stroke="none"
        />
      )
  }
}

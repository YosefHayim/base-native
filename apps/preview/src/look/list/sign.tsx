import type { IconShape } from 'touchmade/icon-shapes'

import { type ListSign, listSigns, type SignName } from './signs'

interface SignProps {
  name: SignName
  size: number
}

const LINE_WIDTH = 1.5
const DOT_RADIUS = 1.2

const signLook = { display: 'block', flexShrink: 0, overflow: 'visible' }

export function Sign({ name, size }: SignProps) {
  return <SignDrawing sign={listSigns[name]} size={size} />
}

interface SignDrawingProps {
  sign: ListSign
  size: number
}

// The link around it says when it moves: see list-rules.ts.
export function SignDrawing({ sign, size }: SignDrawingProps) {
  const { center, distance, kind } = sign.movement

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
      {sign.still?.map(function drawStillShape(shape) {
        return <SignShape key={shape.id} shape={shape} />
      })}

      <g
        data-in-front={sign.isInFront}
        data-movement={kind}
        style={{ transformOrigin: center, ...distance }}
      >
        {sign.moving.map(function drawMovingShape(shape) {
          return <SignShape key={shape.id} shape={shape} />
        })}
      </g>
    </svg>
  )
}

interface SignShapeProps {
  shape: IconShape
  look?: { fill?: string }
}

// A line of any length counts as 1, so all are drawn at one speed.
export function SignShape({ shape, look }: SignShapeProps) {
  switch (shape.kind) {
    case 'path':
      return <path d={shape.d} pathLength={1} style={look} />

    case 'box':
      return (
        <rect
          height={shape.height}
          pathLength={1}
          rx={shape.corner}
          style={look}
          width={shape.width}
          x={shape.x}
          y={shape.y}
        />
      )

    case 'circle':
      return (
        <circle
          cx={shape.cx}
          cy={shape.cy}
          pathLength={1}
          r={shape.r}
          style={look}
        />
      )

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

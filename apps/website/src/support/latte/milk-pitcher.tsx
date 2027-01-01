import type { Point } from './milk-pour'

interface MilkPitcherProps {
  // Where the milk meets the coffee.
  pourPoint: Point
  // From 0, no milk, to 1.
  streamWidth: number
}

const WIDEST_STREAM = 7
const SPOUT_ABOVE_COFFEE = 30

// A steel pitcher from above. Its spout is 0, 0 of the drawing and stands a
// little higher than the place it pours on.
export function MilkPitcher({ pourPoint, streamWidth }: MilkPitcherProps) {
  const spoutX = pourPoint.x + SPOUT_ABOVE_COFFEE * 0.5
  const spoutY = pourPoint.y - SPOUT_ABOVE_COFFEE

  return (
    <g>
      <path
        className="latte-pitcher-cast"
        d={BODY}
        transform={`translate(${spoutX + 16} ${spoutY + 34}) rotate(40)`}
      />

      {streamWidth > 0 && (
        <>
          <ellipse
            className="latte-splash"
            cx={pourPoint.x}
            cy={pourPoint.y}
            rx={6 + streamWidth * 5}
            ry={5 + streamWidth * 4}
          />
          <path
            className="latte-stream"
            d={`M${spoutX} ${spoutY}Q${pourPoint.x + 4} ${spoutY + 8} ${pourPoint.x} ${pourPoint.y}`}
            strokeWidth={1.5 + streamWidth * WIDEST_STREAM}
          />
        </>
      )}

      <g transform={`translate(${spoutX} ${spoutY}) rotate(40)`}>
        <rect
          fill="url(#latte-steel)"
          height="46"
          rx="6"
          width="13"
          x="-6.5"
          y="-140"
        />
        <path d={BODY} fill="url(#latte-steel)" />
        <path d={INSIDE} fill="url(#latte-steel-inside)" />
        <path className="latte-pitcher-milk" d={MILK} />
        <path
          className="latte-pitcher-shine"
          d="M-34 -72A36 36 0 0 1 -10 -96"
        />
      </g>
    </g>
  )
}

const BODY = 'M0 2C5 -8 12 -18 30 -28A44 44 0 1 0 -30 -28C-12 -18 -5 -8 0 2Z'
const INSIDE =
  'M0 -5C5 -14 12 -22 27 -31A39.5 39.5 0 1 0 -27 -31C-12 -22 -5 -14 0 -5Z'

// It runs to the spout, because the pitcher is tilted.
const MILK =
  'M0 -5C5 -14 12 -22 27 -31A39.5 39.5 0 0 0 38.7 -52Q0 -72 -38.7 -52A39.5 39.5 0 0 0 -27 -31C-12 -22 -5 -14 0 -5Z'

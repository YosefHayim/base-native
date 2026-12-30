import type { StraightLinesProps } from './straight-lines-props'

// A browser draws lines itself.
export function StraightLines({
  lines,
  squareSide,
  thickness,
  width,
  height,
  color,
  isTurned = false,
}: StraightLinesProps) {
  // One path, so a see through color does not show twice where lines meet.
  const writtenLines = lines.map(function writeLine(corners) {
    const points = corners.map(function writePoint([x, y]) {
      return `${x} ${y}`
    })

    return `M${points.join('L')}`
  })
  let turn: string | undefined

  if (isTurned) {
    turn = 'scaleX(-1)'
  }

  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={height}
      style={{ transform: turn }}
      viewBox={`0 0 ${squareSide} ${squareSide}`}
      width={width}
    >
      <path
        d={writtenLines.join('')}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={thickness}
      />
    </svg>
  )
}

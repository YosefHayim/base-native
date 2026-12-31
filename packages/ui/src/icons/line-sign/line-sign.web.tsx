import type { LineSignProps } from './line-sign-strokes'

// A browser draws lines itself.
export function LineSign({ corners, thickness, size, color }: LineSignProps) {
  const points = corners.map(function writePoint({ x, y }) {
    return `${x},${y}`
  })

  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      viewBox="0 0 16 16"
      width={size}
    >
      <polyline
        points={points.join(' ')}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={thickness}
      />
    </svg>
  )
}

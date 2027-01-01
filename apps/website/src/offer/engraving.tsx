import { memo } from 'react'

// The fine turned lines of a banknote, drawn around one middle.
interface Band {
  radius: number
  wave: number
  petalCount: number
  lineCount: number
}

const POINT_COUNT = 360
const HALF_SIDE = 260

const bands: readonly Band[] = [
  { radius: 222, wave: 30, petalCount: 24, lineCount: 10 },
  { radius: 158, wave: 34, petalCount: 16, lineCount: 12 },
  { radius: 92, wave: 32, petalCount: 12, lineCount: 10 },
  { radius: 38, wave: 22, petalCount: 8, lineCount: 8 },
]

const bandPaths = bands.map(drawBand)

// It never changes, so it is drawn once and only turned.
export const Engraving = memo(function Engraving() {
  return (
    <svg
      aria-hidden="true"
      className="offer-engraving"
      viewBox={`${-HALF_SIDE} ${-HALF_SIDE} ${HALF_SIDE * 2} ${HALF_SIDE * 2}`}
    >
      {bandPaths.map(function showBand(path) {
        return <path key={path} d={path} />
      })}
    </svg>
  )
})

function drawBand(band: Band): string {
  const lines = Array.from(
    { length: band.lineCount },
    function drawLine(_emptyLine, lineNumber) {
      const shift = (lineNumber / band.lineCount) * Math.PI * 2

      return drawWavyCircle(band, shift)
    },
  )

  return lines.join('')
}

function drawWavyCircle(band: Band, shift: number): string {
  const points = Array.from(
    { length: POINT_COUNT },
    function placePoint(_emptyPoint, pointNumber) {
      const angle = (pointNumber / POINT_COUNT) * Math.PI * 2
      const wave = Math.sin(angle * band.petalCount + shift) * band.wave
      const radius = band.radius + wave
      const across = (Math.cos(angle) * radius).toFixed(1)
      const down = (Math.sin(angle) * radius).toFixed(1)

      return `${across} ${down}`
    },
  )

  return `M${points.join('L')}Z`
}

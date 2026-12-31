import { StyleSheet } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { useDesign } from '../design/design-provider'
import { findLandSpans } from './land-spans'
import {
  findPoint,
  type MapCamera,
  type MapSize,
  measureWorld,
  projectPoint,
} from './places-map-camera'
import { listNumbers } from './places-map-tiles'

interface PlacesMapGroundProps {
  camera: MapCamera
  size: MapSize
  margin: number
}

// The dots of the whole world, and the part of them that is drawn.
interface DotGrid {
  dotsAround: number
  spacing: number
  // Where the first dot of the world is, from the corner of the drawing.
  left: number
  top: number
  firstColumn: number
  lastColumn: number
}

// The land of the world in dots. It needs no picture, no key and no connection.
export function PlacesMapGround({
  camera,
  size,
  margin,
}: PlacesMapGroundProps) {
  const design = useDesign()

  const width = size.width + margin * 2
  const height = size.height + margin * 2
  const grid = placeGrid(camera, { width, height })

  return (
    <Svg
      height={height}
      pointerEvents="none"
      style={[styles.ground, { left: -margin, top: -margin }]}
      width={width}
    >
      <Path
        d={writeLand(grid, height)}
        fill="none"
        stroke={design.switchTrack}
        // Dashes without a length and with round ends are dots.
        strokeDasharray={[DASH, grid.spacing - DASH]}
        strokeLinecap="round"
        strokeWidth={grid.spacing * DOT_SHARE}
      />
    </Svg>
  )
}

// The dots stand still on the map. Closer up there are more of them, so they
// never grow into large blots.
function placeGrid(camera: MapCamera, { width, height }: MapSize): DotGrid {
  const nearestHalfZoom = Math.round(camera.zoom * 2) / 2
  const dotsAround = Math.round(measureWorld(nearestHalfZoom) / DOT_SPACING)
  const world = measureWorld(camera.zoom)
  const spacing = world / dotsAround
  const left = width / 2 - camera.x * world

  return {
    dotsAround,
    spacing,
    left,
    top: height / 2 - camera.y * world,
    firstColumn: Math.ceil(-left / spacing),
    lastColumn: Math.floor((width - left) / spacing),
  }
}

function writeLand(grid: DotGrid, height: number): string {
  const southernmostRow = Math.floor(SOUTHERN_EDGE * grid.dotsAround)
  const firstRow = Math.max(0, Math.ceil(-grid.top / grid.spacing))
  const lastRow = Math.floor((height - grid.top) / grid.spacing)
  const rows = listNumbers(firstRow, Math.min(southernmostRow, lastRow))

  const lines = rows.map(function writeOneRow(row) {
    return writeRow(grid, row)
  })

  return lines.join('')
}

// Every stretch of land is one line, and its dashes look like dots.
function writeRow(grid: DotGrid, row: number): string {
  const { dotsAround, spacing, left, top, firstColumn, lastColumn } = grid
  const { latitude } = findPoint({ x: 0, y: row / dotsAround })
  const spans = findLandSpans(latitude)
  const lineTop = writeNumber(top + row * spacing)

  // Past the date line the world starts again.
  const turns = listNumbers(
    Math.floor(firstColumn / dotsAround),
    Math.floor(lastColumn / dotsAround),
  )
  let lines = ''

  for (const turn of turns) {
    for (const { west, east } of spans) {
      const westernDot = ((west + 180) / 360 + turn) * dotsAround
      const easternDot = ((east + 180) / 360 + turn) * dotsAround
      const from = Math.max(firstColumn, Math.ceil(westernDot))
      const to = Math.min(lastColumn, Math.floor(easternDot))

      if (from <= to) {
        const lineLeft = writeNumber(left + from * spacing)
        const length = writeNumber((to - from) * spacing + DASH)

        lines += `M${lineLeft} ${lineTop}h${length}`
      }
    }
  }

  return lines
}

function writeNumber(amount: number): string {
  return amount.toFixed(2)
}

// About this far apart on the screen, at every zoom.
const DOT_SPACING = 5
const DOT_SHARE = 0.5
const DASH = 0.05

// Antarctica would be a wide bar that ends where the world is cut.
const SOUTHERN_EDGE = projectPoint({ latitude: -60, longitude: 0 }).y

const styles = StyleSheet.create({
  ground: {
    position: 'absolute',
  },
})

import {
  keepInWorld,
  type MapCamera,
  type MapSize,
  measureWorld,
  TILE_SIDE,
} from './places-map-camera'

// Map pictures from a service that you chose. Read its rules first: most of them
// need a key, and all of them want their name on the map.
export interface MapTiles {
  // Such as https://maps.example.com/{z}/{x}/{y}.png
  address: string
  // The line that the source asks for. It is always on the map.
  credit: string
  creditHref?: string
  // The closest pictures that the service has.
  largestZoom?: number
  // On a phone, such as the User-Agent that OpenStreetMap asks for.
  headers?: Record<string, string>
}

export interface TileOnMap {
  key: string
  address: string
  left: number
  top: number
  width: number
  height: number
}

interface TileWindow {
  camera: MapCamera
  size: MapSize
}

const USUAL_LARGEST_ZOOM = 19

// Only the pictures in view. Services forbid loading others ahead.
export function listTiles(
  tiles: MapTiles,
  { camera, size }: TileWindow,
): TileOnMap[] {
  const largestZoom = tiles.largestZoom ?? USUAL_LARGEST_ZOOM
  const tileZoom = Math.max(0, Math.min(Math.round(camera.zoom), largestZoom))
  const tilesAround = 2 ** tileZoom
  const side = TILE_SIDE * 2 ** (camera.zoom - tileZoom)
  const world = measureWorld(camera.zoom)

  const worldLeft = size.width / 2 - camera.x * world
  const worldTop = size.height / 2 - camera.y * world
  const firstColumn = Math.floor(-worldLeft / side)
  const lastColumn = Math.ceil((size.width - worldLeft) / side) - 1
  const firstRow = Math.max(0, Math.floor(-worldTop / side))
  const lastRow = Math.min(
    tilesAround - 1,
    Math.ceil((size.height - worldTop) / side) - 1,
  )

  const shownTiles: TileOnMap[] = []

  for (const row of listNumbers(firstRow, lastRow)) {
    for (const column of listNumbers(firstColumn, lastColumn)) {
      // Both edges on whole points, so no line shows between two pictures.
      const left = Math.round(worldLeft + column * side)
      const top = Math.round(worldTop + row * side)
      const right = Math.round(worldLeft + (column + 1) * side)
      const bottom = Math.round(worldTop + (row + 1) * side)

      shownTiles.push({
        key: `${tileZoom} ${column} ${row}`,
        address: writeTileAddress(tiles.address, {
          zoom: tileZoom,
          column: Math.round(keepInWorld(column / tilesAround) * tilesAround),
          row,
        }),
        left,
        top,
        width: right - left,
        height: bottom - top,
      })
    }
  }

  return shownTiles
}

interface TilePlace {
  zoom: number
  column: number
  row: number
}

function writeTileAddress(
  address: string,
  { zoom, column, row }: TilePlace,
): string {
  return address
    .replace('{z}', String(zoom))
    .replace('{x}', String(column))
    .replace('{y}', String(row))
}

export function listNumbers(first: number, last: number): number[] {
  const length = Math.max(0, last - first + 1)

  return Array.from({ length }, function countOn(_, place) {
    return first + place
  })
}

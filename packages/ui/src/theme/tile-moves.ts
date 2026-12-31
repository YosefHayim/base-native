import { round } from './scene-motion'
import { listCorners, type Point } from './spread-outlines'
import { pickThemes } from './story-button'
import type {
  PageTile,
  PlacedSceneMoment,
  SceneArt,
  SceneColor,
  SceneShape,
  TileMove,
} from './theme-scene/theme-scene'

export const STAYS_IN_PLACE: TileMove = {
  acrossX: 1,
  acrossY: 0,
  downX: 0,
  downY: 1,
  startX: 0,
  startY: 0,
}

export function movePoint(move: TileMove, { x, y }: Point): Point {
  return {
    x: move.acrossX * x + move.downX * y + move.startX,
    y: move.acrossY * x + move.downY * y + move.startY,
  }
}

export function joinMoves(first: TileMove, second: TileMove): TileMove {
  const start = movePoint(second, { x: first.startX, y: first.startY })

  return {
    acrossX: second.acrossX * first.acrossX + second.downX * first.acrossY,
    acrossY: second.acrossY * first.acrossX + second.downY * first.acrossY,
    downX: second.acrossX * first.downX + second.downX * first.downY,
    downY: second.acrossY * first.downX + second.downY * first.downY,
    startX: start.x,
    startY: start.y,
  }
}

// Brings the place `from` to the place `to`, and turns and stretches around it.
export function moveAround({
  from,
  to,
  angle = 0,
  wide = 1,
  high = 1,
}: {
  from: Point
  to: Point
  // In radians, like a clock.
  angle?: number
  wide?: number
  high?: number
}): TileMove {
  const cosine = Math.cos(angle)
  const sine = Math.sin(angle)

  const turned: TileMove = {
    acrossX: cosine * wide,
    acrossY: sine * wide,
    downX: -sine * high,
    downY: cosine * high,
    startX: 0,
    startY: 0,
  }
  const middle = movePoint(turned, from)

  return { ...turned, startX: to.x - middle.x, startY: to.y - middle.y }
}

export function listTileCorners({ box, outline }: PageTile): readonly Point[] {
  return outline ?? listCorners(box)
}

// Painted from the page where that is possible, and drawn in its plain colors on
// phones and in small previews.
export function showTiles(
  tiles: PageTile[],
  moment: PlacedSceneMoment,
): { tiles: PageTile[] | undefined; art: SceneArt[] } {
  if (moment.hasPagePixels) {
    return { tiles, art: [] }
  }

  return { tiles: undefined, art: drawPlainTiles(tiles, moment) }
}

interface PlainDrawing {
  theme: SceneArt['theme']
  color: SceneColor
  shade: number
  path: string
}

// Neighbours with the same look become one shape, because a phone draws few
// shapes faster than many.
function drawPlainTiles(
  tiles: readonly PageTile[],
  moment: PlacedSceneMoment,
): SceneArt[] {
  const { oldTheme, newTheme } = pickThemes(moment)
  const themes = { old: oldTheme, new: newTheme }
  const drawings: PlainDrawing[] = []

  for (const tile of tiles) {
    const theme = themes[tile.page]
    const color = pickPlainColor(tile)
    const path = drawMovedTile(tile)
    const lastDrawing = drawings.at(-1)

    if (
      lastDrawing?.theme == theme &&
      lastDrawing.color == color &&
      lastDrawing.shade == tile.shade
    ) {
      lastDrawing.path += path
    } else {
      drawings.push({ theme, color, shade: tile.shade, path })
    }
  }

  return drawings.map(function drawInPlainColors(drawing): SceneArt {
    const { theme, color, shade, path } = drawing
    const shapes: SceneShape[] = [{ path, fill: color }]

    if (shade > 0) {
      shapes.push({ path, fill: '#000000', opacity: shade })
    }

    if (shade < 0) {
      shapes.push({ path, fill: '#ffffff', opacity: -shade })
    }

    return { place: 'over-both', theme, shapes }
  })
}

function pickPlainColor({ look }: PageTile): SceneColor {
  if (look == 'print' || look == 'paper') {
    return 'page'
  }

  return 'rim'
}

function drawMovedTile(tile: PageTile): string {
  const corners = listTileCorners(tile).map(function moveCorner(corner) {
    const { x, y } = movePoint(tile.move, corner)

    return `${round(x)} ${round(y)}`
  })

  return `M${corners.join('L')}Z`
}

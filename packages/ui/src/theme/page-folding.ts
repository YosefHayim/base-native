import { mixPoints } from './scene-motion'
import { listCorners, type Point } from './spread-outlines'
import type { SceneScreen, TileMove } from './theme-scene/theme-scene'
import { joinMoves, movePoint, STAYS_IN_PLACE } from './tile-moves'

// A flat part of the folded page. A page without folds has only one.
export interface PaperLayer {
  // Its corners on the page, and how they are brought to their place.
  outline: Point[]
  move: TileMove
  isBackSeen: boolean
  // Only while it's in the air: 0 lies flat, 1 stands upright.
  lifted: number
}

// A straight fold. What lies on the side of the arrow is turned over the line.
export interface PaperFold {
  through: Point
  arrow: Point
  // From 0, still flat, to 1, all the way over.
  share: number
}

export function layPageFlat({ width, height }: SceneScreen): PaperLayer[] {
  return [
    {
      outline: listCorners({ left: 0, top: 0, width, height }),
      move: STAYS_IN_PLACE,
      isBackSeen: false,
      lifted: 0,
    },
  ]
}

// From the back to the front, before and after the fold.
export function foldPaper(
  layers: readonly PaperLayer[],
  fold: PaperFold,
): PaperLayer[] {
  if (fold.share == 0) {
    return [...layers]
  }

  const opposite = { x: -fold.arrow.x, y: -fold.arrow.y }

  const stayingLayers = layers.flatMap(function keepOneSide(layer) {
    return cutLayer(layer, fold.through, opposite)
  })
  const turningLayers = layers.flatMap(function turnOtherSide(layer) {
    return cutLayer(layer, fold.through, fold.arrow).map(
      function turnOver(half) {
        return turnLayer(half, fold)
      },
    )
  })

  // Once it's over, the layer that was at the back is in front.
  if (fold.share > 0.5) {
    turningLayers.reverse()
  }

  return [...stayingLayers, ...turningLayers]
}

function turnLayer(layer: PaperLayer, fold: PaperFold): PaperLayer {
  let { isBackSeen } = layer

  if (fold.share > 0.5) {
    isBackSeen = isBackSeen == false
  }

  return {
    outline: layer.outline,
    move: joinMoves(layer.move, turnAroundLine(fold)),
    isBackSeen,
    lifted: Math.sin(fold.share * Math.PI),
  }
}

// Seen from above, paper that turns around a line gets narrower, and then wide
// again on the other side.
function turnAroundLine({ through, arrow, share }: PaperFold): TileMove {
  const narrowing = Math.cos(share * Math.PI) - 1

  const move = {
    acrossX: 1 + narrowing * arrow.x * arrow.x,
    acrossY: narrowing * arrow.x * arrow.y,
    downX: narrowing * arrow.x * arrow.y,
    downY: 1 + narrowing * arrow.y * arrow.y,
    startX: 0,
    startY: 0,
  }
  const moved = movePoint(move, through)

  return { ...move, startX: through.x - moved.x, startY: through.y - moved.y }
}

// The part of a layer on the side of the arrow, if there is any.
function cutLayer(
  layer: PaperLayer,
  through: Point,
  arrow: Point,
): PaperLayer[] {
  const outline: Point[] = []

  for (const [order, corner] of layer.outline.entries()) {
    const nextCorner = layer.outline[(order + 1) % layer.outline.length]
    const way = measureSide(corner)
    const nextWay = measureSide(nextCorner ?? corner)

    if (way >= 0) {
      outline.push(corner)
    }

    if (nextCorner != null && way * nextWay < 0) {
      outline.push(mixPoints(corner, nextCorner, way / (way - nextWay)))
    }
  }

  if (outline.length < 3) {
    return []
  }

  return [{ ...layer, outline }]

  // How far a corner is from the line. Below zero it's on the other side.
  function measureSide(corner: Point): number {
    const place = movePoint(layer.move, corner)
    const way =
      (place.x - through.x) * arrow.x + (place.y - through.y) * arrow.y

    // A corner on the line belongs to both sides.
    if (Math.abs(way) < 0.01) {
      return 0
    }

    return way
  }
}

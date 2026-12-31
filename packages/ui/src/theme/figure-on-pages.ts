import type { Point } from './spread-outlines'
import { pickThemes } from './story-button'
import { turnPoint } from './theme-scene/looks'
import type {
  PageBoard,
  PageName,
  PagePiece,
  PlacedSceneMoment,
  SceneArt,
  SceneShape,
} from './theme-scene/theme-scene'

// The same figure on every page that is seen, each time in the ink of that page.
// So it changes its color exactly where the new theme passes behind it.
export function drawOnEveryPage(
  shapes: SceneShape[],
  pieces: readonly PagePiece[],
  moment: PlacedSceneMoment,
): SceneArt[] {
  const isAnyPageMoving = pieces.some(function isMoving({ board }) {
    return board != null
  })

  if (isAnyPageMoving == false) {
    return [
      { place: 'on-old-page', theme: pickTheme('old', moment), shapes },
      { place: 'on-new-page', theme: pickTheme('new', moment), shapes },
    ]
  }

  return pieces.map(function drawOnPiece(piece) {
    return {
      place: 'over-both',
      theme: pickTheme(piece.page, moment),
      shapes,
      seenInside: findSeenOutline(piece, moment),
    }
  })
}

function pickTheme(page: PageName, moment: PlacedSceneMoment) {
  const { oldTheme, newTheme } = pickThemes(moment)

  if (page == 'old') {
    return oldTheme
  }

  return newTheme
}

// The outline of a piece on the screen, after it was cut and moved.
function findSeenOutline(
  { cut, board }: PagePiece,
  { width, height }: PlacedSceneMoment,
): Point[] {
  const outline = cut?.outline ?? [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ]

  if (board == null) {
    return outline
  }

  return outline.map(function moveCorner(corner) {
    return seeOnBoard({ viewingDistance: width * 3, ...board }, corner)
  })
}

export interface SeenBoard extends PageBoard {
  viewingDistance: number
}

// Where a place of a moved page is seen, like the browser shows the page.
export function seeOnBoard(board: SeenBoard, place: Point): Point {
  const { pin, angle, lean, turn = 0, depth = 0, viewingDistance } = board
  const flat = turnPoint({ x: place.x - pin.x, y: place.y - pin.y }, angle)

  // Around the upright line of the pin first, then around its level line.
  const { x: across, y: turnedAway } = turnPoint({ x: flat.x, y: 0 }, turn)
  const { x: down, y: towardsEye } = turnPoint(
    { x: flat.y, y: -turnedAway },
    lean,
  )
  const nearness = viewingDistance / (viewingDistance - towardsEye + depth)

  return {
    x: pin.x + (board.x + across) * nearness,
    y: pin.y + (board.y + down) * nearness,
  }
}

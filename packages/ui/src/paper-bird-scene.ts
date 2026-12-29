import { keepBetween } from './keep-between'
import {
  foldPaper,
  layPageFlat,
  type PaperFold,
  type PaperLayer,
} from './page-folding'
import { tilePainter } from './page-tiles'
import { drawBird } from './paper-bird'
import { makePlayable } from './playable-scene'
import {
  followCurve,
  mix,
  readShare,
  readTrack,
  smoothen,
  type Track,
} from './scene-motion'
import type { Point } from './spread-outlines'
import { drawStoryButton } from './story-button'
import {
  PAGES_ARE_OPEN_AT,
  type PageTile,
  type PlacedSceneMoment,
  type SceneArt,
  type ScenePicture,
  type SceneScreen,
  type TileMove,
} from './theme-scene'
import {
  joinMoves,
  moveAround,
  movePoint,
  STAYS_IN_PLACE,
  showTiles,
} from './tile-moves'

const FOLDS_STRIPS_AT = 0.16
const FOLDS_CORNERS_AT = 0.42
const FOLDS_IN_HALF_AT = 0.86
const BIRD_OPENS_AT = 1.16
const BIRD_IS_OPEN_AT = 1.5
const FLIES_OFF_AT = 1.4
const SCENE_SECONDS = 2.35

// The page folds itself into a paper bird and flies away. The other theme was
// below it all the time.
export const paperBirdScene = makePlayable({
  name: 'paper-bird',
  secondsToDark: SCENE_SECONDS,
  secondsToLight: SCENE_SECONDS,
  secondPress: 'turns-back',
  isSameFromBothSides: true,
  draw: drawPaperBirdScene,
  pagePainter: tilePainter,
})

function drawPaperBirdScene(moment: PlacedSceneMoment): ScenePicture {
  const { action } = moment
  let seconds = 0

  if (action.kind == 'pressed') {
    seconds = action.time * SCENE_SECONDS
  }

  const button = drawButton(seconds, moment)

  if (seconds < PAGES_ARE_OPEN_AT) {
    return { pieces: [{ page: 'old' }], art: button }
  }

  const paper = showTiles(drawPaper(seconds, moment), moment)

  return {
    pieces: [{ page: 'new' }],
    tiles: paper.tiles,
    art: [...paper.art, ...button],
  }
}

function drawPaper(seconds: number, moment: PlacedSceneMoment): PageTile[] {
  if (seconds < BIRD_OPENS_AT) {
    return drawFoldedPage(seconds, moment)
  }

  if (seconds < SCENE_SECONDS) {
    return drawFlyingBird(seconds, moment)
  }

  return []
}

function drawButton(seconds: number, moment: PlacedSceneMoment): SceneArt[] {
  return drawStoryButton(
    {
      seconds,
      changesAt: FOLDS_CORNERS_AT,
      homeAt: FOLDS_CORNERS_AT,
      end: SCENE_SECONDS,
    },
    moment,
  )
}

// Folding

function drawFoldedPage(
  seconds: number,
  moment: PlacedSceneMoment,
): PageTile[] {
  let layers = layPageFlat(moment)

  for (const fold of listFolds(seconds, moment)) {
    layers = foldPaper(layers, fold)
  }

  const middle = findMiddle(moment)
  const shrinking = moveAround({
    from: middle,
    to: middle,
    wide: readPaperSize(seconds, moment),
    high: readPaperSize(seconds, moment),
  })

  return layers.map(function drawLayer(layer) {
    return drawPaperLayer({ layer, shrinking, moment })
  })
}

// Only a square can become a bird. So the longer sides go first, then the four
// corners meet in the middle, and then one half goes over the other.
function listFolds(seconds: number, screen: SceneScreen): PaperFold[] {
  const { x, y } = findMiddle(screen)
  const half = Math.min(screen.width, screen.height) / 2
  const isWide = screen.width > screen.height
  const inHalf = readFold(seconds, FOLDS_IN_HALF_AT)
  let sides = [UP, DOWN]

  if (isWide) {
    sides = [LEFT, RIGHT]
  }

  const strips = sides.map(function foldStrip(arrow, order): PaperFold {
    return {
      arrow,
      through: { x: x + arrow.x * half, y: y + arrow.y * half },
      share: readFold(seconds, FOLDS_STRIPS_AT + order * 0.08),
    }
  })

  const corners = CORNER_ARROWS.map(function foldCorner(arrow, order) {
    const way = half * Math.SQRT1_2

    return {
      arrow,
      through: { x: x + arrow.x * way, y: y + arrow.y * way },
      share: readFold(seconds, FOLDS_CORNERS_AT + order * 0.07),
    }
  })

  const lastArrow = { x: -findFlightSide(screen), y: 0 }

  return [
    ...strips,
    ...corners,
    { arrow: lastArrow, through: { x, y }, share: inHalf },
  ]
}

const UP = { x: 0, y: -1 }
const DOWN = { x: 0, y: 1 }
const LEFT = { x: -1, y: 0 }
const RIGHT = { x: 1, y: 0 }

const CORNER_ARROWS: Point[] = [
  { x: -Math.SQRT1_2, y: -Math.SQRT1_2 },
  { x: Math.SQRT1_2, y: Math.SQRT1_2 },
  { x: Math.SQRT1_2, y: -Math.SQRT1_2 },
  { x: -Math.SQRT1_2, y: Math.SQRT1_2 },
]

const FOLD_SECONDS = 0.28

function readFold(seconds: number, startsAt: number): number {
  const share = readShare(seconds, startsAt, startsAt + FOLD_SECONDS)

  return smoothen(share)
}

function drawPaperLayer({
  layer,
  shrinking,
  moment,
}: {
  layer: PaperLayer
  shrinking: TileMove
  moment: PlacedSceneMoment
}): PageTile {
  const { outline, move, isBackSeen, lifted } = layer
  let look: PageTile['look'] = 'print'
  let darkness = lifted * 0.3

  if (isBackSeen) {
    look = 'paper'
    darkness += 0.08
  }

  return {
    page: 'old',
    box: findBoxAround(outline),
    outline,
    move: joinMoves(move, shrinking),
    look,
    shade: shadePaper(darkness, moment),
  }
}

// Dark paper can't get darker, so there the light shows the folds.
function shadePaper(
  darkness: number,
  { isGettingDark }: PlacedSceneMoment,
): number {
  if (isGettingDark) {
    return darkness
  }

  return -darkness * 0.7
}

function findBoxAround(outline: readonly Point[]): PageTile['box'] {
  const lefts = outline.map(function readLeft({ x }) {
    return x
  })
  const tops = outline.map(function readTop({ y }) {
    return y
  })
  const left = Math.min(...lefts)
  const top = Math.min(...tops)

  return {
    left,
    top,
    width: Math.max(...lefts) - left,
    height: Math.max(...tops) - top,
  }
}

function findMiddle({ width, height }: SceneScreen): Point {
  return { x: width / 2, y: height / 2 }
}

// 1 is the whole page. At the end the triangle is as large as the bird.
function readPaperSize(seconds: number, screen: SceneScreen): number {
  const { width, height } = screen
  const smallest = measureBird(screen) / Math.min(width, height)
  const shrunk = readShare(seconds, FOLDS_STRIPS_AT + 0.1, BIRD_OPENS_AT)

  return mix(1, smallest, smoothen(shrunk))
}

// Flying

function measureBird({ width, height }: SceneScreen): number {
  return keepBetween(Math.min(width, height) * 0.6, 220, 480)
}

// Away from the button, so that it never flies through it.
function findFlightSide({ width, button }: SceneScreen): number {
  if (button.x > width / 2) {
    return -1
  }

  return 1
}

const FLAP: Track = [
  [BIRD_OPENS_AT, 0],
  [BIRD_IS_OPEN_AT - 0.04, 1],
  [BIRD_IS_OPEN_AT + 0.12, -0.7],
  [BIRD_IS_OPEN_AT + 0.28, 0.95],
  [BIRD_IS_OPEN_AT + 0.41, -0.6],
  [BIRD_IS_OPEN_AT + 0.56, 0.9],
  [BIRD_IS_OPEN_AT + 0.69, -0.5],
  [SCENE_SECONDS, 0.8],
]

function drawFlyingBird(
  seconds: number,
  moment: PlacedSceneMoment,
): PageTile[] {
  const { width, height } = moment
  const size = measureBird(moment)
  const side = findFlightSide(moment)
  const middle = findMiddle(moment)
  const flown = readShare(seconds, FLIES_OFF_AT, SCENE_SECONDS) ** 1.7

  const place = followCurve(
    {
      from: middle,
      bend: { x: middle.x + side * width * 0.16, y: middle.y + height * 0.2 },
      to: { x: middle.x + side * (width / 2 + size), y: -size * 0.6 },
    },
    flown,
  )

  const flight = moveAround({
    from: { x: 0, y: 0 },
    to: place,
    angle: side * mix(0.12, -0.5, flown) * readShare(flown, 0, 0.1),
    wide: side * size,
    high: size,
  })

  const facets = drawBird({
    opened: smoothen(readShare(seconds, BIRD_OPENS_AT, BIRD_IS_OPEN_AT)),
    flap: readTrack(FLAP, seconds),
  })

  return facets.map(function drawFacet({ corners, shade }) {
    const outline = corners.map(function placeCorner(corner) {
      return movePoint(flight, corner)
    })

    return {
      page: 'old',
      box: findBoxAround(outline),
      outline,
      move: STAYS_IN_PLACE,
      look: 'paper',
      shade: shadePaper(shade, moment),
    }
  })
}

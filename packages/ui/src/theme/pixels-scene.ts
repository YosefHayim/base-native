import {
  drawPageSquares,
  type ReadablePage,
  readPagePixels,
} from './page-pixels'
import { drawPixelButton } from './pixels-button'
import {
  findPageEdge,
  listMovingBlocks,
  listPixelSizes,
  type PixelBlock,
} from './pixels-wave'
import { makePlayable } from './playable-scene'
import { readTrack, scatter, type Track } from './scene-motion'
import { drawBox, type Point, placeOnCircle } from './spread-outlines'
import { pickThemes } from './story-button'
import type {
  PageCut,
  PagePiece,
  PageSquare,
  PlacedSceneMoment,
  SceneArt,
  SceneColor,
  ScenePicture,
} from './theme-scene/theme-scene'

const SCENE_SECONDS = 1.55

// Shares of the way of one square.
const NEW_PAGE_IS_THERE_AT = 0.3
const SHRINKS_AWAY_AT = 0.66

// A wave runs from the button over the page. At its front the page itself falls
// into pixels, turns over square by square, and gets sharp in the other theme.
export const pixelsScene = makePlayable({
  name: 'pixels',
  secondsToDark: SCENE_SECONDS,
  secondsToLight: SCENE_SECONDS,
  secondPress: 'turns-back',
  draw: drawPixelsScene,

  pagePainter: {
    isSharp: false,

    readPage(page: ReadablePage) {
      const pixelSizes = listPixelSizes(page.width)

      return readPagePixels(page, pixelSizes)
    },

    drawPicture: drawPageSquares,
  },
})

function drawPixelsScene(moment: PlacedSceneMoment): ScenePicture {
  const { action, hasPagePixels } = moment

  if (action.kind != 'pressed') {
    return { pieces: [{ page: 'old' }], art: drawPixelButton(0, moment) }
  }

  const seconds = action.time * SCENE_SECONDS
  const blocks = listMovingBlocks(seconds, moment)
  const pieces = listPages(seconds, moment)
  const button = drawPixelButton(seconds, moment)

  if (hasPagePixels) {
    const squares = showInPixels(blocks, listPixelSizes(moment.width))

    return { pieces, squares, art: button }
  }

  return { pieces, art: [...drawPlainPixels(blocks, moment), ...button] }
}

function listPages(seconds: number, moment: PlacedSceneMoment): PagePiece[] {
  const { width, height, button } = moment
  const edge = findPageEdge(seconds, moment)

  if (edge == 0) {
    return [{ page: 'old' }]
  }

  if (edge > Math.hypot(width, height)) {
    return [{ page: 'new' }]
  }

  return [{ page: 'old' }, { page: 'new', cut: cutCircle(button, edge) }]
}

function cutCircle(middle: Point, radius: number): PageCut {
  const corners = [...Array(CIRCLE_CORNERS).keys()]

  return {
    kind: 'cut',
    outline: corners.map(function placeCorner(corner) {
      return placeOnCircle({ ...middle, radius }, corner / CIRCLE_CORNERS)
    }),
    phoneCut: {
      kind: 'oval',
      middle,
      radiusAlong: radius,
      radiusAcross: radius,
      turn: 0,
    },
  }
}

const CIRCLE_CORNERS = 48

// The page itself in pixels, for browsers

// Which of the four sizes of pixels a page has, up to this share of the way.
const OLD_PAGE_STEPS = [
  { until: 0.09, step: 0 },
  { until: 0.18, step: 1 },
  { until: 0.28, step: 2 },
  { until: 1, step: 3 },
]

const NEW_PAGE_STEPS = [
  { until: 0.7, step: 3 },
  { until: 0.8, step: 2 },
  { until: 0.9, step: 1 },
  { until: 1, step: 0 },
]

// How much a square of the old page has shrunk away from the new one behind it.
const OLD_SQUARE: Track = [
  [0.32, 1],
  [SHRINKS_AWAY_AT, 0, 'even'],
]

function showInPixels(
  blocks: readonly PixelBlock[],
  pixelSizes: readonly number[],
): PageSquare[] {
  const oldSquares = blocks
    .filter(function isStillThere({ share }) {
      return share < SHRINKS_AWAY_AT
    })
    .map(function showOldPage({ share, ...place }): PageSquare {
      const grown = shrinkInSteps(share)

      return {
        ...place,
        page: 'old',
        pixelSize: pickPixelSize(OLD_PAGE_STEPS, share, pixelSizes),
        grown,
        lift: Math.round(place.size * LIFT * Number(grown < 1)),
      }
    })

  const newSquares = blocks
    .filter(function isBehindOldPage({ share }) {
      return share > NEW_PAGE_IS_THERE_AT
    })
    .map(function showNewPage({ share, ...place }): PageSquare {
      return {
        ...place,
        page: 'new',
        pixelSize: pickPixelSize(NEW_PAGE_STEPS, share, pixelSizes),
        grown: 1,
        lift: 0,
      }
    })

  return [...newSquares, ...oldSquares]
}

// Whole pixels at a time. In between, neighbours would show thin lines.
function shrinkInSteps(share: number): number {
  const grown = readTrack(OLD_SQUARE, share)

  return Math.round(grown * SHRINKING_STEPS) / SHRINKING_STEPS
}

const SHRINKING_STEPS = 4
const LIFT = 0.07

function pickPixelSize(
  steps: typeof OLD_PAGE_STEPS,
  share: number,
  pixelSizes: readonly number[],
): number {
  const nextStep = steps.find(function isStillAt({ until }) {
    return share <= until
  })

  return pixelSizes[nextStep?.step ?? 0] ?? 1
}

// Squares in the plain colors of the page, for phones

// Most of a page is empty.
const PLAIN_COLORS: SceneColor[] = ['page', 'page', 'page', 'fill']
const ALL_QUARTERS_ARE_THERE_AT = 0.3

// The same wave without what is on the page. The quarters of a square appear one
// after another, the old color shrinks away, and the quarters of the new one leave.
function drawPlainPixels(
  blocks: readonly PixelBlock[],
  moment: PlacedSceneMoment,
): SceneArt[] {
  const { oldTheme, newTheme } = pickThemes(moment)

  const comingBlocks = blocks.filter(function isComing({ share }) {
    return share <= NEW_PAGE_IS_THERE_AT
  })
  const newBlocks = blocks.filter(function isBehindOldPage({ share }) {
    return share > NEW_PAGE_IS_THERE_AT
  })

  const comingPixels = comingBlocks.flatMap(listQuarters)
  const newPixels = newBlocks.flatMap(listQuarters)
  const shrinkingPixels = newBlocks.map(shrinkPlainSquare)

  return [
    {
      place: 'over-both',
      theme: newTheme,
      shapes: paintPixels(newPixels),
    },
    {
      place: 'over-both',
      theme: oldTheme,
      shapes: paintPixels([...comingPixels, ...shrinkingPixels]),
    },
  ]
}

interface PlainPixel {
  path: string
  color: SceneColor
}

function listQuarters({ left, top, size, share }: PixelBlock): PlainPixel[] {
  const half = size / 2
  const quarters = [
    { x: left, y: top },
    { x: left + half, y: top },
    { x: left, y: top + half },
    { x: left + half, y: top + half },
  ]
  const shareOfQuarters = Math.min(share, 1 - share) / ALL_QUARTERS_ARE_THERE_AT

  return quarters
    .filter(function isThere({ x, y }) {
      return scatter(x / half, y / half) < shareOfQuarters
    })
    .map(function drawQuarter({ x, y }) {
      return {
        path: drawBox({ left: x, top: y, width: half, height: half }),
        color: pickPlainColor(x, y),
      }
    })
}

function shrinkPlainSquare({ left, top, size, share }: PixelBlock): PlainPixel {
  const shownSize = size * shrinkInSteps(share)
  const gap = (size - shownSize) / 2

  return {
    path: drawBox({
      left: left + gap,
      top: top + gap,
      width: shownSize,
      height: shownSize,
    }),
    color: pickPlainColor(left, top),
  }
}

function pickPlainColor(x: number, y: number): SceneColor {
  const colorPlace = Math.floor(scatter(y, x) * PLAIN_COLORS.length)

  return PLAIN_COLORS[colorPlace] ?? 'page'
}

// One shape for each color, because a phone draws few shapes faster than many.
function paintPixels(pixels: readonly PlainPixel[]): SceneArt['shapes'] {
  const colors = new Set(
    pixels.map(function readColor({ color }) {
      return color
    }),
  )

  return [...colors].map(function paintColor(color) {
    const pixelsOfThisColor = pixels.filter(function hasColor(pixel) {
      return pixel.color == color
    })
    const paths = pixelsOfThisColor.map(function readPath({ path }) {
      return path
    })

    return { path: paths.join(''), fill: color }
  })
}

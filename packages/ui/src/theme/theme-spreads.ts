import {
  type Box,
  drawBox,
  drawBoxes,
  drawDisc,
  drawDiscHole,
  drawPolygon,
  drawRoundedBox,
  type Point,
  placeOnCircle,
} from './spread-outlines'

export const THEME_SPREADS = [
  'none',
  'circle',
  'soft-circle',
  'rings',
  'middle-circle',
  'rectangle',
  'diamond',
  'iris',
  'rise',
  'drop',
  'from-start',
  'from-end',
  'diagonal',
  'corner',
  'doors-open',
  'doors-close',
  'split',
  'blinds',
  'comb',
  'stairs',
  'tiles',
  'checkerboard',
  'dots',
  'clock',
  'wave',
  'sun',
  'eclipse',
  'ink',
  'fade',
  'blur',
] as const

export type ThemeSpread = (typeof THEME_SPREADS)[number]

export interface SpreadScreen {
  width: number
  height: number
  buttonX: number
  buttonY: number
  isRightToLeft: boolean
  isGettingDark: boolean
}

export interface SpreadMoment extends SpreadScreen {
  progress: number
}

export interface GlowPicture {
  kind: 'glow'
  x: number
  y: number
  clearRadius: number
  edgeRadius: number
}

// What of the new theme shows at one moment: an outline, a light with a soft
// edge, or the whole screen at once.
export type SpreadPicture =
  | { kind: 'outline'; path: string }
  | GlowPicture
  | { kind: 'veil'; opacity: number; blur: number }

export type MovingSpread = Exclude<ThemeSpread, 'none'>

export function drawThemeSpread(
  spread: MovingSpread,
  moment: SpreadMoment,
): SpreadPicture {
  switch (spread) {
    case 'soft-circle':
      return drawSoftCircle(moment)

    case 'fade':
      return { kind: 'veil', opacity: ease(moment.progress), blur: 0 }

    case 'blur':
      return drawBlur(moment)

    default:
      return { kind: 'outline', path: drawSpreadOutline(spread, moment) }
  }
}

function drawSpreadOutline(
  spread: Exclude<MovingSpread, 'soft-circle' | 'fade' | 'blur'>,
  moment: SpreadMoment,
): string {
  switch (spread) {
    case 'circle':
      return drawButtonCircle(moment)

    case 'rings':
      return drawRings(moment)

    case 'middle-circle':
      return drawMiddleCircle(moment)

    case 'rectangle':
      return drawRectangle(moment)

    case 'diamond':
      return drawDiamond(moment)

    case 'iris':
      return drawIris(moment)

    case 'rise':
      return drawRise(moment)

    case 'drop':
      return drawDrop(moment)

    case 'from-start':
      return drawFromSide(moment, moment.isRightToLeft)

    case 'from-end':
      return drawFromSide(moment, moment.isRightToLeft == false)

    case 'diagonal':
      return drawDiagonal(moment)

    case 'corner':
      return drawCorner(moment)

    case 'doors-open':
      return drawDoorsOpen(moment)

    case 'doors-close':
      return drawDoorsClose(moment)

    case 'split':
      return drawSplit(moment)

    case 'blinds':
      return drawBlinds(moment)

    case 'comb':
      return drawComb(moment)

    case 'stairs':
      return drawStairs(moment)

    case 'tiles':
      return drawTiles(moment)

    case 'checkerboard':
      return drawCheckerboard(moment)

    case 'dots':
      return drawDots(moment)

    case 'clock':
      return drawClock(moment)

    case 'wave':
      return drawWave(moment)

    case 'sun':
      return drawSun(moment)

    case 'eclipse':
      return drawEclipse(moment)

    case 'ink':
      return drawInk(moment)
  }
}

// From the button

function drawButtonCircle(moment: SpreadMoment): string {
  const button = readButton(moment)
  const radius = measureToFarthestCorner(button, moment) * ease(moment.progress)

  return drawDisc({ ...button, radius })
}

function drawSoftCircle(moment: SpreadMoment): SpreadPicture {
  const button = readButton(moment)
  const farthest = measureToFarthestCorner(button, moment)
  const clearRadius = farthest * ease(moment.progress)

  return { kind: 'glow', ...button, clearRadius, edgeRadius: clearRadius * 1.6 }
}

function drawRings(moment: SpreadMoment): string {
  const button = readButton(moment)
  const ringWidth = measureToFarthestCorner(button, moment) / RING_COUNT

  return listNumbers(RING_COUNT)
    .map(function drawRing(ring) {
      const turn = readTurn({
        progress: moment.progress,
        order: ring / (RING_COUNT - 1),
        share: 0.6,
      })

      const innerRadius = ring * ringWidth
      const outerRadius = innerRadius + (ringWidth + SEAM) * turn

      return (
        drawDisc({ ...button, radius: outerRadius }) +
        drawDiscHole({ ...button, radius: innerRadius })
      )
    })
    .join('')
}

// From the middle

function drawMiddleCircle(moment: SpreadMoment): string {
  const middle = readMiddle(moment)
  const radius = measureToFarthestCorner(middle, moment) * ease(moment.progress)

  return drawDisc({ ...middle, radius })
}

function drawRectangle(moment: SpreadMoment): string {
  const { width, height, progress } = moment
  const grown = ease(progress)
  const shortSide = Math.min(width, height)
  const corner = shortSide * 0.45 * grown * (1 - grown)

  return drawRoundedBox({
    left: (width - width * grown) / 2,
    top: (height - height * grown) / 2,
    width: width * grown,
    height: height * grown,
    corner,
  })
}

function drawDiamond({ width, height, progress }: SpreadMoment): string {
  const middleX = width / 2
  const middleY = height / 2
  const reachX = width * ease(progress)
  const reachY = height * ease(progress)

  return drawPolygon([
    { x: middleX, y: middleY - reachY },
    { x: middleX + reachX, y: middleY },
    { x: middleX, y: middleY + reachY },
    { x: middleX - reachX, y: middleY },
  ])
}

// Closing to the middle

function drawIris(moment: SpreadMoment): string {
  const middle = readMiddle(moment)
  const closed = ease(moment.progress)
  const openRadius =
    measureToFarthestCorner(middle, moment) / Math.cos(Math.PI / IRIS_BLADES)
  const radius = openRadius * (1 - closed)

  // Counted backwards, because a hole runs against the outline around it.
  const holeCorners = listNumbers(IRIS_BLADES).map(function placeBlade(blade) {
    const turn = closed * IRIS_TWIST - blade / IRIS_BLADES

    return placeOnCircle({ ...middle, radius }, turn)
  })

  return drawWholeScreen(moment) + drawPolygon(holeCorners)
}

// From the edges

function drawRise({ width, height, progress }: SpreadMoment): string {
  const shownHeight = height * ease(progress)

  return drawBox({
    left: 0,
    top: height - shownHeight,
    width,
    height: shownHeight,
  })
}

function drawDrop({ width, height, progress }: SpreadMoment): string {
  return drawBox({ left: 0, top: 0, width, height: height * ease(progress) })
}

function drawFromSide(moment: SpreadMoment, isFromRight: boolean): string {
  const { width, height, progress } = moment
  const shownWidth = width * ease(progress)

  if (isFromRight) {
    const left = width - shownWidth

    return drawBox({ left, top: 0, width: shownWidth, height })
  }

  return drawBox({ left: 0, top: 0, width: shownWidth, height })
}

// From the corners

function drawDiagonal(moment: SpreadMoment): string {
  const { width, height, progress } = moment
  const reach = ease(progress) * 2
  const start = placeFromStart(0, moment)
  const end = placeFromStart(width * reach, moment)

  return drawPolygon([
    { x: start, y: 0 },
    { x: end, y: 0 },
    { x: start, y: height * reach },
  ])
}

function drawCorner(moment: SpreadMoment): string {
  const corner = { x: placeFromStart(0, moment), y: moment.height }
  const radius = measureToFarthestCorner(corner, moment) * ease(moment.progress)

  return drawDisc({ ...corner, radius })
}

// Doors

function drawDoorsOpen({ width, height, progress }: SpreadMoment): string {
  const shownWidth = width * ease(progress)
  const left = (width - shownWidth) / 2

  return drawBox({ left, top: 0, width: shownWidth, height })
}

function drawDoorsClose({ width, height, progress }: SpreadMoment): string {
  const doorWidth = ((width + SEAM) / 2) * ease(progress)

  return drawBoxes([
    { left: 0, top: 0, width: doorWidth, height },
    { left: width - doorWidth, top: 0, width: doorWidth, height },
  ])
}

function drawSplit({ width, height, progress }: SpreadMoment): string {
  const shownHeight = height * ease(progress)
  const top = (height - shownHeight) / 2

  return drawBox({ left: 0, top, width, height: shownHeight })
}

// Strips

function drawBlinds({ width, height, progress }: SpreadMoment): string {
  const slats = cutIntoStrips(height, 110)

  const shownSlats = slats.map(function openSlat({ start, size, order }) {
    const turn = readTurn({ progress, order, share: 0.7 })

    return { left: 0, top: start, width, height: (size + SEAM) * turn }
  })

  return drawBoxes(shownSlats)
}

function drawComb(moment: SpreadMoment): string {
  const { width, height, progress } = moment
  const teeth = cutIntoStrips(height, 120)

  const shownTeeth = teeth.map(function pushTooth(tooth, place) {
    const shownWidth = width * ease(progress)

    const box = {
      left: 0,
      top: tooth.start,
      width: shownWidth,
      height: tooth.size + SEAM,
    }

    if (place % 2 == 0) {
      return turnToReadingSide(box, moment)
    }

    return turnToReadingSide({ ...box, left: width - shownWidth }, moment)
  })

  return drawBoxes(shownTeeth)
}

function drawStairs(moment: SpreadMoment): string {
  const { width, height, progress } = moment
  const steps = cutIntoStrips(width, 170)

  const shownSteps = steps.map(function lowerStep({ start, size, order }) {
    const turn = readTurn({ progress, order, share: 0.5 })
    const step = { left: start, top: 0, width: size + SEAM }

    return turnToReadingSide({ ...step, height: height * turn }, moment)
  })

  return drawBoxes(shownSteps)
}

// Tiles

function drawTiles(moment: SpreadMoment): string {
  const tiles = cutIntoTiles(moment, 120)

  const shownTiles = tiles.map(function growTile(tile) {
    const order = (tile.fromStart + tile.fromTop) / 2
    const turn = readTurn({ progress: moment.progress, order, share: 0.45 })
    const width = (tile.width + SEAM) * turn
    const height = (tile.height + SEAM) * turn

    const box = {
      left: tile.left + (tile.width - width) / 2,
      top: tile.top + (tile.height - height) / 2,
      width,
      height,
    }

    return turnToReadingSide(box, moment)
  })

  return drawBoxes(shownTiles)
}

function drawCheckerboard(moment: SpreadMoment): string {
  const tiles = cutIntoTiles(moment, 150)

  const shownTiles = tiles.map(function turnTile(tile) {
    const order = (tile.column + tile.row) % 2
    const turn = readTurn({ progress: moment.progress, order, share: 0.5 })
    const width = (tile.width + SEAM) * turn
    const left = tile.left + (tile.width - width) / 2

    return { left, top: tile.top, width, height: tile.height + SEAM }
  })

  return drawBoxes(shownTiles)
}

function drawDots(moment: SpreadMoment): string {
  return cutIntoTiles(moment, 90)
    .map(function growDot(tile) {
      const turn = readTurn({
        progress: moment.progress,
        order: 1 - tile.fromTop,
        share: 0.5,
      })

      const fullRadius = Math.hypot(tile.width, tile.height) / 2 + SEAM

      return drawDisc({
        x: tile.left + tile.width / 2,
        y: tile.top + tile.height / 2,
        radius: fullRadius * turn,
      })
    })
    .join('')
}

// Time

function drawClock(moment: SpreadMoment): string {
  const middle = readMiddle(moment)
  const swept = ease(moment.progress)
  const radius =
    measureToFarthestCorner(middle, moment) / Math.cos(Math.PI / HAND_STEPS)

  const edge = listNumbers(HAND_STEPS + 1).map(function placeHand(step) {
    return placeOnCircle({ ...middle, radius }, (swept * step) / HAND_STEPS)
  })

  return drawPolygon([middle, ...edge])
}

// Nature

function drawWave({ width, height, progress }: SpreadMoment): string {
  const swell = height * 0.045
  const level = height + swell - ease(progress) * (height + swell * 2)
  const waveLength = Math.max(width * 0.7, 420)

  const surface = listNumbers(WAVE_STEPS + 1).map(function placeWater(step) {
    const x = (width * step) / WAVE_STEPS
    const turn = (x / waveLength + progress) * Math.PI * 2
    const lift = Math.sin(turn) * 0.7 + Math.sin(turn * 1.7 + 1) * 0.3

    return { x, y: level + lift * swell }
  })

  return drawPolygon([
    ...surface,
    { x: width, y: height + swell * 2 },
    { x: 0, y: height + swell * 2 },
  ])
}

// Light comes up like the sun. For the dark, the last light goes down the same way.
function drawSun(moment: SpreadMoment): string {
  if (moment.isGettingDark) {
    const setting = placeSun(moment, 1 - ease(moment.progress))

    return drawWholeScreen(moment) + drawDiscHole(setting)
  }

  return drawDisc(placeSun(moment, ease(moment.progress)))
}

function placeSun(moment: SpreadMoment, risen: number) {
  const { width, height } = moment
  const middle = readMiddle(moment)
  const lowRadius = Math.min(width, height) * 0.3
  const highRadius = measureToFarthestCorner(middle, moment)
  const lowPlace = height + lowRadius

  return {
    x: middle.x,
    y: lowPlace + (middle.y - lowPlace) * risen,
    radius: lowRadius + (highRadius - lowRadius) * risen,
  }
}

// First only a sun is left of the old theme, then the moon moves over it.
function drawEclipse(moment: SpreadMoment): string {
  const { width, height, progress } = moment
  const middle = readMiddle(moment)
  const closing = readTurn({ progress, order: 0, share: 0.5 })
  const covering = readTurn({ progress, order: 1, share: 0.55 })

  const openRadius = measureToFarthestCorner(middle, moment)
  const sunRadius = Math.min(width, height) * 0.28
  const leftRadius = openRadius + (sunRadius - openRadius) * closing
  const moonRadius = sunRadius + SEAM
  const distance = (leftRadius + moonRadius) * (1 - covering)
  const moon = placeOnCircle({ ...middle, radius: distance }, 0.13)

  return [
    drawWholeScreen(moment),
    drawDiscHole({ ...middle, radius: leftRadius }),
    drawDisc({ ...moon, radius: moonRadius }),
  ].join('')
}

function drawInk(moment: SpreadMoment): string {
  const { width, height, progress } = moment
  const button = readButton(moment)
  const farthest = measureToFarthestCorner(button, moment)

  const firstDrop = {
    ...button,
    radius: farthest / (1 - INK_WOBBLE),
    order: 0,
    share: 1,
    lean: 0,
  }

  const otherDrops = INK_DROPS.map(function placeDrop(drop) {
    return {
      x: placeFromStart(width * drop.across, moment),
      y: height * drop.down,
      radius: Math.max(width, height) * drop.size,
      order: drop.order,
      share: 0.7,
      lean: drop.across * 7,
    }
  })

  return [firstDrop, ...otherDrops]
    .map(function growDrop({ x, y, radius, order, share, lean }) {
      const turn = readTurn({ progress, order, share })

      const edge = listNumbers(INK_STEPS).map(function placeEdge(step) {
        const angle = (step / INK_STEPS) * Math.PI * 2
        const wobble =
          Math.sin(angle * 3 + lean) * 0.6 + Math.sin(angle * 5 - lean) * 0.4

        const reach = radius * turn * (1 + wobble * INK_WOBBLE)

        return placeOnCircle({ x, y, radius: reach }, step / INK_STEPS)
      })

      return drawPolygon(edge)
    })
    .join('')
}

// Quiet

function drawBlur({ progress }: SpreadMoment): SpreadPicture {
  const middleOfTheWay = Math.sin(Math.PI * progress)

  return {
    kind: 'veil',
    opacity: ease(progress),
    blur: LARGEST_BLUR * middleOfTheWay,
  }
}

// Parts and places

const RING_COUNT = 5
const IRIS_BLADES = 8
const IRIS_TWIST = 0.2
const HAND_STEPS = 24
const WAVE_STEPS = 36
const INK_STEPS = 72
const INK_WOBBLE = 0.03
const LARGEST_BLUR = 14

// A circle of four curves is not perfectly round, so it goes a little further.
const PAST_THE_CORNER = 2

// Neighbors overlap by one pixel, so that no hairline shows between them.
const SEAM = 1

const INK_DROPS = [
  { across: 0.22, down: 0.68, size: 0.26, order: 0.1 },
  { across: 0.62, down: 0.86, size: 0.2, order: 0.45 },
  { across: 0.4, down: 0.24, size: 0.16, order: 0.7 },
  { across: 0.07, down: 0.2, size: 0.14, order: 0.95 },
]

interface Strip {
  start: number
  size: number
  order: number
}

interface Tile extends Box {
  column: number
  row: number
  fromStart: number
  fromTop: number
}

interface TurnOfPart {
  progress: number
  order: number
  share: number
}

function ease(progress: number): number {
  return progress * progress * (3 - 2 * progress)
}

// Parts move one after another. The first (order 0) moves at once, the last
// (order 1) ends with the whole movement, and each takes its share of the time.
function readTurn({ progress, order, share }: TurnOfPart): number {
  const start = order * (1 - share)
  const passed = (progress - start) / share

  return ease(Math.min(Math.max(passed, 0), 1))
}

function listNumbers(count: number): number[] {
  return [...Array(count).keys()]
}

function cutIntoStrips(length: number, wantedSize: number): Strip[] {
  const count = Math.max(Math.round(length / wantedSize), 4)
  const size = length / count

  return listNumbers(count).map(function placeStrip(place) {
    return { start: place * size, size, order: place / (count - 1) }
  })
}

function cutIntoTiles(screen: SpreadScreen, wantedSize: number): Tile[] {
  const columns = cutIntoStrips(screen.width, wantedSize)
  const rows = cutIntoStrips(screen.height, wantedSize)

  return rows.flatMap(function cutRow(row, rowPlace) {
    return columns.map(function placeTile(column, columnPlace) {
      return {
        left: column.start,
        top: row.start,
        width: column.size,
        height: row.size,
        column: columnPlace,
        row: rowPlace,
        fromStart: column.order,
        fromTop: row.order,
      }
    })
  })
}

function drawWholeScreen({ width, height }: SpreadScreen): string {
  return drawBox({ left: 0, top: 0, width, height })
}

function readButton({ buttonX, buttonY }: SpreadScreen): Point {
  return { x: buttonX, y: buttonY }
}

function readMiddle({ width, height }: SpreadScreen): Point {
  return { x: width / 2, y: height / 2 }
}

function measureToFarthestCorner(place: Point, screen: SpreadScreen): number {
  const farthestX = Math.max(place.x, screen.width - place.x)
  const farthestY = Math.max(place.y, screen.height - place.y)

  return Math.hypot(farthestX, farthestY) + PAST_THE_CORNER
}

function placeFromStart(distance: number, screen: SpreadScreen): number {
  if (screen.isRightToLeft) {
    return screen.width - distance
  }

  return distance
}

function turnToReadingSide(box: Box, screen: SpreadScreen): Box {
  if (screen.isRightToLeft) {
    return { ...box, left: screen.width - box.left - box.width }
  }

  return box
}

import { keepBetween } from '../device/keep-between'
import { readShare, scatter } from './scene-motion'
import type { Box } from './spread-outlines'
import type { PageName, PageTile, SceneScreen } from './theme-scene/theme-scene'
import { moveAround, STAYS_IN_PLACE } from './tile-moves'

export interface BoardSize {
  columns: number
  rows: number
  flapWidth: number
  flapHeight: number
}

export interface FlapPlace {
  column: number
  row: number
}

// What a flap shows: a place of the board on one of the pages.
interface FlapFace extends FlapPlace {
  page: PageName
}

interface TurningFlap {
  place: FlapPlace
  front: FlapFace
  back: FlapFace
  // From 0, still up, to 1, all the way down.
  fallen: number
}

const BOARD_STARTS = 0.14
const ROWS_SECONDS = 0.95
const ROW_SECONDS = 0.24
const LATEST_START = 0.05
const TURN_SECONDS = 0.13

// A flap of a real board turns past other letters until it finds its own.
const TURNS = 3
export const FLAP_SECONDS = TURNS * TURN_SECONDS

export const BOARD_SECONDS =
  BOARD_STARTS + ROWS_SECONDS + ROW_SECONDS + LATEST_START + FLAP_SECONDS

export function measureBoard({ width, height }: SceneScreen): BoardSize {
  const columns = Math.round(width / keepBetween(width / 26, 30, 52))
  const flapWidth = width / columns
  const rows = Math.round(height / (flapWidth * 1.3))

  return { columns, rows, flapWidth, flapHeight: height / rows }
}

export function placeFlap(
  { column, row }: FlapPlace,
  { flapWidth, flapHeight }: BoardSize,
): Box {
  return {
    left: column * flapWidth,
    top: row * flapHeight,
    width: flapWidth,
    height: flapHeight,
  }
}

function findStartOfRow(row: number, { rows }: BoardSize): number {
  return BOARD_STARTS + (ROWS_SECONDS * row) / rows
}

export function findStartOfFlap(place: FlapPlace, board: BoardSize): number {
  const { column, row } = place
  const wait = (ROW_SECONDS * column) / board.columns
  const chance = LATEST_START * scatter(column, row)

  return findStartOfRow(row, board) + wait + chance
}

export function findEndOfRow(row: number, board: BoardSize): number {
  return findStartOfRow(row, board) + ROW_SECONDS + LATEST_START + FLAP_SECONDS
}

// Rows end one after another, so the finished ones lie above all others.
export function countFinishedRows(seconds: number, board: BoardSize): number {
  const finishedRows = listNumbersBelow(board.rows).filter(
    function isFinished(row) {
      return seconds >= findEndOfRow(row, board)
    },
  )

  return finishedRows.length
}

// All flaps that have started, in the rows that aren't finished yet.
export function drawFlaps(seconds: number, board: BoardSize): PageTile[] {
  const wholeFlaps: PageTile[] = []
  const slots: PageTile[] = []
  const stillHalves: PageTile[] = []
  const fallingHalves: PageTile[] = []
  const unfinishedRows = listNumbersBelow(board.rows).slice(
    countFinishedRows(seconds, board),
  )

  for (const row of unfinishedRows) {
    for (const column of listNumbersBelow(board.columns)) {
      const place = { column, row }
      const passed = seconds - findStartOfFlap(place, board)
      const flap = turnFlap(place, passed, board)

      if (passed >= FLAP_SECONDS) {
        wholeFlaps.push(showWholeFlap(place, board))
      } else if (flap != null) {
        slots.push(drawSlot(place, board))
        stillHalves.push(...drawStillHalves(flap, board))
        fallingHalves.push(drawFallingHalf(flap, board))
      }
    }
  }

  // Equal shades next to each other are drawn faster on a phone.
  fallingHalves.sort(function putDarkFirst(first, second) {
    return second.shade - first.shade
  })

  return [...wholeFlaps, ...slots, ...stillHalves, ...fallingHalves]
}

function listNumbersBelow(count: number): number[] {
  return [...Array(count).keys()]
}

function turnFlap(
  place: FlapPlace,
  passed: number,
  board: BoardSize,
): TurningFlap | null {
  const turn = Math.floor(passed / TURN_SECONDS)
  const faces = listFaces(place, board)
  const front = faces[turn]
  const back = faces[turn + 1]

  if (passed <= 0 || front == null || back == null) {
    return null
  }

  const turnStart = turn * TURN_SECONDS
  const share = readShare(passed, turnStart, turnStart + TURN_SECONDS)

  // Its own weight pulls it down, so it gets faster.
  return { place, front, back, fallen: share ** 1.5 }
}

function listFaces({ column, row }: FlapPlace, board: BoardSize): FlapFace[] {
  const { columns, rows } = board
  const otherColumn = Math.floor(scatter(column, row + 40) * columns)
  const otherRow = Math.floor(scatter(column + 40, row) * rows)

  return [
    { page: 'old', column, row },
    { page: 'old', column: otherColumn, row },
    { page: 'new', column, row: otherRow },
    { page: 'new', column, row },
  ]
}

function showWholeFlap(place: FlapPlace, board: BoardSize): PageTile {
  return {
    page: 'new',
    box: placeFlap(place, board),
    move: STAYS_IN_PLACE,
    look: 'print',
    shade: 0,
  }
}

// The dark board behind the flaps, seen in the thin gaps between them.
function drawSlot(place: FlapPlace, board: BoardSize): PageTile {
  return { ...showWholeFlap(place, board), look: 'paper', shade: 0.75 }
}

// The falling half uncovers the next flap above, and covers the last one below.
function drawStillHalves(
  { place, front, back, fallen }: TurningFlap,
  board: BoardSize,
): PageTile[] {
  let shadowBelow = 0

  if (fallen > 0.4) {
    shadowBelow = 0.25
  }

  return [
    drawHalf({ place, face: back, half: 'upper', shade: 0.15 }, board),
    drawHalf({ place, face: front, half: 'lower', shade: shadowBelow }, board),
  ]
}

function drawFallingHalf(
  { place, front, back, fallen }: TurningFlap,
  board: BoardSize,
): PageTile {
  const height = Math.abs(Math.cos(fallen * Math.PI))
  const darkness = Math.round((1 - height) * SHADE_STEPS) / SHADE_STEPS

  if (fallen < 0.5) {
    const shade = darkness * 0.5

    return drawHalf({ place, face: front, half: 'upper', height, shade }, board)
  }

  // Its other side catches the light on the way down.
  const shade = -darkness * 0.3

  return drawHalf({ place, face: back, half: 'lower', height, shade }, board)
}

const SHADE_STEPS = 6

interface FlapHalf {
  place: FlapPlace
  face: FlapFace
  half: 'upper' | 'lower'
  shade: number
  // 1 stands upright, 0 is seen from its edge.
  height?: number
}

function drawHalf(
  { place, face, half, shade, height = 1 }: FlapHalf,
  board: BoardSize,
): PageTile {
  const shown = placeFlap(face, board)
  const home = placeFlap(place, board)
  const halfHeight = home.height / 2
  let shownTop = shown.top
  let gapFromMiddle = -GAP / 2

  if (half == 'lower') {
    shownTop += halfHeight
    gapFromMiddle = GAP / 2
  }

  return {
    page: face.page,
    box: { ...shown, top: shownTop, height: halfHeight },
    look: 'print',
    shade,

    // Both halves hang on the middle line of the flap.
    move: moveAround({
      from: { x: shown.left + shown.width / 2, y: shown.top + halfHeight },
      to: {
        x: home.left + home.width / 2,
        y: home.top + halfHeight + gapFromMiddle,
      },
      wide: 1 - GAP / home.width,
      high: height * (1 - GAP / halfHeight),
    }),
  }
}

const GAP = 1.4

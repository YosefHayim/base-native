import { tilePainter } from './page-tiles'
import { makePlayable } from './playable-scene'
import { listCorners } from './spread-outlines'
import { drawStoryButton } from './story-button'
import type {
  PagePiece,
  PlacedSceneMoment,
  SceneArt,
  ScenePicture,
} from './theme-scene/theme-scene'
import { showTiles } from './tile-moves'
import {
  BOARD_SECONDS,
  type BoardSize,
  countFinishedRows,
  drawFlaps,
  findEndOfRow,
  measureBoard,
} from './turning-flaps'

// The page turns over in small flaps, row by row, like the board of an old train
// station.
export const stationBoardScene = makePlayable({
  name: 'station-board',
  secondsToDark: BOARD_SECONDS,
  secondsToLight: BOARD_SECONDS,
  secondPress: 'turns-back',
  isSameFromBothSides: true,
  draw: drawBoardScene,
  pagePainter: tilePainter,
})

function drawBoardScene(moment: PlacedSceneMoment): ScenePicture {
  const { action } = moment
  const board = measureBoard(moment)

  if (action.kind != 'pressed') {
    return { pieces: [{ page: 'old' }], art: drawButton(0, moment, board) }
  }

  const seconds = action.time * BOARD_SECONDS
  const flaps = showTiles(drawFlaps(seconds, board), moment)

  return {
    pieces: listPages(seconds, moment, board),
    tiles: flaps.tiles,
    art: [...flaps.art, ...drawButton(seconds, moment, board)],
  }
}

function listPages(
  seconds: number,
  { width }: PlacedSceneMoment,
  board: BoardSize,
): PagePiece[] {
  const finishedRows = countFinishedRows(seconds, board)

  if (finishedRows == 0) {
    return [{ page: 'old' }]
  }

  if (finishedRows == board.rows) {
    return [{ page: 'new' }]
  }

  const box = {
    left: 0,
    top: 0,
    width,
    height: finishedRows * board.flapHeight,
  }

  return [
    { page: 'old' },
    {
      page: 'new',
      cut: {
        kind: 'cut',
        outline: listCorners(box),
        phoneCut: { kind: 'box', box },
      },
    },
  ]
}

// The button changes together with the flaps of its row.
function drawButton(
  seconds: number,
  moment: PlacedSceneMoment,
  board: BoardSize,
): SceneArt[] {
  const row = Math.floor(moment.button.y / board.flapHeight)
  const changesAt = findEndOfRow(row, board) - 0.25

  return drawStoryButton(
    { seconds, changesAt, homeAt: changesAt, end: BOARD_SECONDS },
    moment,
  )
}

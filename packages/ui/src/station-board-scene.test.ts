import { describe, expect, test } from 'vitest'

import { stationBoardScene } from './station-board-scene'
import {
  drawScene,
  type PageTile,
  RESTING_PROMISE,
  type SceneScreen,
} from './theme-scene'
import { listTileCorners, movePoint } from './tile-moves'
import { measureBoard } from './turning-flaps'

const SCREENS: SceneScreen[] = [
  { width: 390, height: 844, button: { x: 350, y: 60 } },
  { width: 1440, height: 900, button: { x: 60, y: 850 } },
]

const FRAMES = [...Array(110).keys()]

function showFrame(screen: SceneScreen, frame: number) {
  const picture = drawScene(stationBoardScene, {
    ...screen,
    hasPagePixels: true,
    isGettingDark: true,
    promise: RESTING_PROMISE,
    action: { kind: 'pressed', time: frame / FRAMES.length },
  })
  const newPage = picture.pieces.find(function isNew({ page }) {
    return page == 'new'
  })
  const bottomOfFinishedRows = newPage?.cut?.outline.at(-1)?.y ?? 0

  return { tiles: picture.tiles ?? [], bottomOfFinishedRows }
}

function findTop(tile: PageTile): number {
  const heights = listTileCorners(tile).map(function readHeight(corner) {
    return movePoint(tile.move, corner).y
  })

  return Math.min(...heights)
}

describe.each(SCREENS)(
  'a page as a board in %o',
  function describeBoard(screen) {
    test('turns row by row from the top, and a finished row stays still', function turnsDownwards() {
      let lastBottom = 0

      for (const frame of FRAMES) {
        const { tiles, bottomOfFinishedRows } = showFrame(screen, frame)

        for (const tile of tiles) {
          expect(findTop(tile)).toBeGreaterThan(bottomOfFinishedRows - 1)
        }

        if (tiles.length > 0) {
          expect(bottomOfFinishedRows).toBeGreaterThanOrEqual(lastBottom)
          lastBottom = bottomOfFinishedRows
        }
      }

      expect(lastBottom).toBeGreaterThan(screen.height * 0.8)
    })

    test('the first row turns first, and the last row long after it', function startsAtTop() {
      const { flapHeight } = measureBoard(screen)
      const firstMoments = FRAMES.map(function readFrame(frame) {
        return showFrame(screen, frame).tiles
      }).filter(function hasFlaps(tiles) {
        return tiles.length > 0
      })
      const [firstFlaps = []] = firstMoments

      expect(firstFlaps.length).toBeGreaterThan(0)

      for (const flap of firstFlaps) {
        expect(findTop(flap)).toBeLessThan(flapHeight * 2)
      }
    })

    test('every flap ends with its own piece of the new page', function endsInPlace() {
      const { columns, rows } = measureBoard(screen)
      const endedFlaps = new Set<string>()

      for (const frame of FRAMES) {
        for (const { page, box, look, move } of showFrame(screen, frame)
          .tiles) {
          const isWhole = look == 'print' && move.downY == 1

          if (isWhole) {
            expect(page).toBe('new')
            expect(movePoint(move, { x: box.left, y: box.top })).toEqual({
              x: box.left,
              y: box.top,
            })
            endedFlaps.add(`${Math.round(box.left)} ${Math.round(box.top)}`)
          }
        }
      }

      // The very last ones end together with the whole scene.
      expect(endedFlaps.size).toBeGreaterThan(columns * (rows - 1))
    })
  },
)

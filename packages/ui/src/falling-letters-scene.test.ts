import { describe, expect, test } from 'vitest'

import { fallingLettersScene } from './falling-letters-scene'
import {
  ALL_PARTS_ARE_HOME_AT,
  dropPart,
  liftPart,
  NEW_THEME_RISES_AT,
  planFall,
} from './falling-parts'
import {
  drawScene,
  type LoosePart,
  type PageTile,
  RESTING_PROMISE,
  type SceneScreen,
} from './theme-scene'
import { movePoint } from './tile-moves'

const SCREENS: SceneScreen[] = [
  { width: 390, height: 844, button: { x: 350, y: 60 } },
  { width: 390, height: 844, button: { x: 40, y: 800 } },
  { width: 1440, height: 900, button: { x: 1390, y: 40 } },
]

const CARD: LoosePart = {
  box: { left: 20, top: 100, width: 340, height: 200 },
  card: {
    fill: 'white',
    border: 'gray',
    borderWidth: 1,
    corner: 12,
    opacity: 1,
  },
}

const PICTURE_ON_CARD: LoosePart = {
  box: { left: 40, top: 120, width: 300, height: 120 },
}

const LETTERS: LoosePart[] = [...Array(400).keys()].map(
  function writeLetter(order) {
    const line = Math.floor(order / 40)

    return {
      box: {
        left: 20 + (order % 40) * 8,
        top: 90 + line * 24,
        width: 8,
        height: 16,
      },
    }
  },
)

const BADGE: LoosePart = {
  ...CARD,
  box: { left: 300, top: 700, width: 32, height: 32 },
}

const SIGN_ON_BADGE: LoosePart = {
  box: { left: 308, top: 708, width: 16, height: 16 },
}

const PAGE = [CARD, PICTURE_ON_CARD, BADGE, SIGN_ON_BADGE, ...LETTERS]

// A letter may show a little of itself below the edge while it lies askew.
const LETTER_SIZE = 16

function showTiles(screen: SceneScreen, seconds: number): PageTile[] {
  const picture = drawScene(fallingLettersScene, {
    ...screen,
    looseParts: { old: PAGE, new: PAGE },
    hasPagePixels: true,
    isGettingDark: true,
    promise: RESTING_PROMISE,
    action: {
      kind: 'pressed',
      time: seconds / fallingLettersScene.secondsToDark,
    },
  })

  return picture.tiles ?? []
}

function listFallingTiles(tiles: readonly PageTile[]): PageTile[] {
  return tiles.filter(function isLoose({ look }) {
    return look != 'paper'
  })
}

function findMiddle({ box, move }: PageTile) {
  return movePoint(move, {
    x: box.left + box.width / 2,
    y: box.top + box.height / 2,
  })
}

describe.each(SCREENS)(
  'a page that falls down in %o',
  function describeFall(screen) {
    test('every letter and card falls down, faster and faster, and none gets lost', function fallsWithWeight() {
      const fall = planFall(PAGE, screen)

      expect(fall).toHaveLength(PAGE.length)

      for (const falling of fall) {
        const { home, leavesAt, landsAt, restingPlace } = falling
        const halfWay = (leavesAt + landsAt) / 2
        const heights = [leavesAt, halfWay, landsAt].map(
          function findHeight(seconds) {
            return movePoint(dropPart(falling, seconds), home).y
          },
        )
        const [start = 0, middle = 0, end = 0] = heights

        expect(start).toBeCloseTo(home.y, 6)
        expect(end - middle).toBeGreaterThan(middle - start)
        expect(restingPlace.y).toBeGreaterThan(home.y)
      }
    })

    test('the letters pile up on the floor, and none falls out of the screen', function pilesUp() {
      const tiles = listFallingTiles(showTiles(screen, NEW_THEME_RISES_AT))
      const letters = tiles.filter(function isLetter({ box }) {
        return box.width == 8
      })
      const heights = letters.map(function readHeight(letter) {
        return findMiddle(letter).y
      })

      expect(letters).toHaveLength(LETTERS.length)
      expect(Math.max(...heights)).toBeLessThanOrEqual(screen.height)

      // A pile, not one line on the floor.
      expect(Math.min(...heights)).toBeLessThan(screen.height - LETTER_SIZE * 2)

      for (const letter of letters) {
        const { x } = findMiddle(letter)

        expect(x).toBeGreaterThanOrEqual(0)
        expect(x).toBeLessThanOrEqual(screen.width)
      }
    })

    test('a picture is never hidden by the card it lies on', function keepsOrder() {
      const boxes = planFall(PAGE, screen).map(function readBox({ part }) {
        return part.box
      })

      expect(boxes.indexOf(PICTURE_ON_CARD.box)).toBeGreaterThan(
        boxes.indexOf(CARD.box),
      )
      expect(boxes.indexOf(SIGN_ON_BADGE.box)).toBeGreaterThan(
        boxes.indexOf(BADGE.box),
      )
    })

    test('the new theme lifts every letter back into its own place', function liftsBack() {
      for (const falling of planFall(PAGE, screen)) {
        const { home } = falling
        const place = movePoint(
          liftPart(falling, ALL_PARTS_ARE_HOME_AT, screen),
          home,
        )

        expect(place.x).toBeCloseTo(home.x, 6)
        expect(place.y).toBeCloseTo(home.y, 6)
      }

      const tiles = listFallingTiles(showTiles(screen, ALL_PARTS_ARE_HOME_AT))

      expect(tiles).toHaveLength(PAGE.length)
      expect(
        tiles.every(function isOfNewPage({ page }) {
          return page == 'new'
        }),
      ).toBe(true)
    })

    test('each letter is there exactly once in every picture', function countsLetters() {
      for (const frame of Array(60).keys()) {
        const seconds = 0.2 + (frame / 60) * (ALL_PARTS_ARE_HOME_AT - 0.2)
        const tiles = listFallingTiles(showTiles(screen, seconds))

        expect(tiles, `after ${seconds} seconds`).toHaveLength(PAGE.length)
      }
    })
  },
)

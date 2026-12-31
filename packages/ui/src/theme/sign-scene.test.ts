import { expect, test } from 'vitest'

import { placeEye, toRadians } from './scene-depth'
import { listPosts, seeOnSide, signScene } from './sign-scene'
import {
  type PageBoard,
  type PagePiece,
  type PlacedSceneMoment,
  RESTING_PROMISE,
} from './theme-scene/theme-scene'

const SCREENS = [
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 390, height: 844, button: { x: 352, y: 98 } },
  { width: 1435, height: 901, button: { x: 1080, y: 620 } },
]
const PICTURES = 120

function showMoment(
  screen: (typeof SCREENS)[number],
  isGettingDark: boolean,
  time: number,
) {
  const moment: PlacedSceneMoment = {
    ...screen,
    isGettingDark,
    isMirrored: false,
    promise: RESTING_PROMISE,
    action: { kind: 'pressed', time },
  }

  return signScene.draw(moment)
}

function readLeftAndRight({ cut }: PagePiece) {
  const across = (cut?.outline ?? []).map(function readX({ x }) {
    return x
  })

  return { left: Math.min(...across), right: Math.max(...across) }
}

function isNotCutAway(piece: PagePiece) {
  const { left, right } = readLeftAndRight(piece)

  return right > left
}

// Where a browser puts a place of a page that is held by this board.
function followBoard(board: PageBoard, x: number, y: number) {
  const { pin, turn = 0, depth = 0, faceDepth = 0 } = board
  const { viewingDistance = 0 } = board
  const fromPin = x - pin.x
  const sine = Math.sin(toRadians(turn))
  const cosine = Math.cos(toRadians(turn))
  const towardsEye = faceDepth * cosine - fromPin * sine - depth
  const scale = viewingDistance / (viewingDistance - towardsEye)

  return {
    x: pin.x + (fromPin * cosine + faceDepth * sine + board.x) * scale,
    y: pin.y + (y - pin.y) * scale,
  }
}

test('flat posts cover the whole screen and leave no gap between them', function meetsWithoutGap() {
  for (const screen of SCREENS) {
    const boxes = listPosts(screen)
      .map(function pickBox({ box }) {
        return box
      })
      .sort(function fromTheLeft(first, second) {
        return first.left - second.left
      })
    let coveredUntil = 0

    for (const { left, width } of boxes) {
      expect(left).toBe(coveredUntil)
      expect(Number.isInteger(left)).toBe(true)
      coveredUntil = left + width
    }

    expect(coveredUntil).toBe(screen.width)
  }
})

test('a post that stopped shows the page itself, so its text cannot move any more', function stopsWithoutJump() {
  for (const screen of SCREENS) {
    const firstPost = listPosts(screen).find(function hasButton(post) {
      return post.stepsFromButton == 0
    })

    // The first post has just stopped, and others still turn.
    const { pieces } = showMoment(screen, true, 0.77 / 1.45)
    const turningPieces = pieces.filter(function isTurning({ board }) {
      return board != null
    })
    const stoppedPiece = pieces.find(function isOnFirstPost(piece) {
      const { left } = readLeftAndRight(piece)

      return left == firstPost?.box.left && isNotCutAway(piece)
    })

    expect(turningPieces.length).toBeGreaterThan(0)
    expect(stoppedPiece?.page).toBe('new')
    expect(stoppedPiece?.board).toBeUndefined()
    expect(stoppedPiece?.shade).toBeUndefined()

    for (const isGettingDark of [true, false]) {
      const lastPicture = showMoment(screen, isGettingDark, 1.41 / 1.45)

      expect(lastPicture.pieces).toEqual([{ page: 'new' }])
    }
  }
})

test('a page turns exactly like the poster and the button drawn on its post', function pageFollowsPost() {
  for (const screen of SCREENS) {
    const eye = placeEye(screen, 820)

    for (const picture of Array(PICTURES).keys()) {
      const { pieces } = showMoment(screen, false, picture / PICTURES)

      for (const { board, cut } of pieces) {
        if (board != null && cut?.phoneCut.kind == 'box') {
          const { box } = cut.phoneCut
          const side = { box, turn: board.turn ?? 0, eye }

          for (const x of [box.left, box.left + box.width]) {
            const onPage = followBoard(board, x, 0)
            const drawn = seeOnSide(side, { x, y: 0 })

            expect(onPage.x).toBeCloseTo(drawn.x, 6)
            expect(onPage.y).toBeCloseTo(drawn.y, 6)
          }
        }
      }
    }
  }
})

test('the sides of a post stay joined at their edges while it turns', function keepsItsShape() {
  for (const screen of SCREENS) {
    const eye = placeEye(screen, 820)

    for (const { box } of listPosts(screen)) {
      for (let angle = 0; angle <= 360; angle += 5) {
        const side = { box, turn: -angle, eye }
        const nextSide = { box, turn: 120 - angle, eye }
        const right = seeOnSide(side, { x: box.left + box.width, y: 0 })
        const nextLeft = seeOnSide(nextSide, { x: box.left, y: 0 })

        expect(nextLeft.x).toBeCloseTo(right.x, 6)
        expect(nextLeft.y).toBeCloseTo(right.y, 6)
      }
    }
  }
})

test('something already moves 0.1 seconds after the press', function answersAtOnce() {
  for (const screen of SCREENS) {
    for (const isGettingDark of [true, false]) {
      const pressed = showMoment(screen, isGettingDark, 0)
      const soonTime = 0.1 / signScene.secondsToDark
      const soon = showMoment(screen, isGettingDark, soonTime)

      // The pages aren't open yet, so the movement must be in the drawings.
      expect(soon.pieces).toEqual([{ page: 'old' }])
      expect(soon.art).not.toEqual(pressed.art)
    }
  }
})

test('the sunrise is only seen on the way to light', function showsSunrise() {
  for (const screen of SCREENS) {
    const halfway = JSON.stringify(showMoment(screen, false, 0.4))
    const halfwayToDark = JSON.stringify(showMoment(screen, true, 0.4))

    expect(halfway).toContain('#d4683f')
    expect(halfwayToDark).not.toContain('#d4683f')
  }
})

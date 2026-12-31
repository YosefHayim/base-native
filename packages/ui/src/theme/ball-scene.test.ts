import { describe, expect, test } from 'vitest'

import {
  BALL_HOME_SECONDS,
  BALL_IN_HOLE,
  type BallMoment,
  describeBoards,
  findBall,
  findPlate,
  HALF_THICKNESS,
  showPlatePoint,
} from './ball-plate'
import { ballScene } from './ball-scene'
import { SCENE_BUTTON_RADIUS } from './scene-button'
import { drawOval } from './scene-motion'
import type { Point } from './spread-outlines'
import { drawSunAndMoon } from './sun-and-moon'
import {
  drawScene,
  type PageBoard,
  RESTING_PROMISE,
} from './theme-scene/theme-scene'

const FRAME_SECONDS = 1 / 60
const SCENE_SECONDS = 1.8

const SMALL_PHONE = { width: 320, height: 568, button: { x: 284, y: 36 } }
const PHONE = { width: 390, height: 844, button: { x: 350, y: 60 } }
const LOWER_BUTTON = { width: 390, height: 844, button: { x: 200, y: 700 } }
const LAPTOP = { width: 1440, height: 900, button: { x: 1390, y: 40 } }

const STORIES = [SMALL_PHONE, PHONE, LOWER_BUTTON, LAPTOP].flatMap(
  function playBothWays(screen) {
    return [
      { ...screen, isGettingDark: true },
      { ...screen, isGettingDark: false },
    ]
  },
)

function listMoments(story: (typeof STORIES)[number]): BallMoment[] {
  const frames = Math.round(SCENE_SECONDS / FRAME_SECONDS)

  return [...Array(frames).keys()].map(function countSeconds(frame) {
    return { ...story, seconds: frame * FRAME_SECONDS }
  })
}

function measureWay(from: Point, to: Point) {
  return Math.hypot(from.x - to.x, from.y - to.y)
}

// What a browser makes of a board: where a place on its face is seen.
function seeOnBoard(board: PageBoard, spot: Point): Point {
  const { pin, lean, turn = 0, depth = 0, faceDepth = 0 } = board
  const distance = board.viewingDistance ?? 0
  const leaned = (lean * Math.PI) / 180
  const turned = (turn * Math.PI) / 180
  const across = spot.x - pin.x
  const down = spot.y - pin.y

  const turnedAcross = across * Math.cos(turned) + faceDepth * Math.sin(turned)
  const towardsEye = faceDepth * Math.cos(turned) - across * Math.sin(turned)
  const leanedDown = down * Math.cos(leaned) - towardsEye * Math.sin(leaned)
  const leanedDepth = down * Math.sin(leaned) + towardsEye * Math.cos(leaned)
  const scale = distance / (distance + depth - leanedDepth)

  return { x: pin.x + turnedAcross * scale, y: pin.y + leanedDown * scale }
}

const BUTTON_FACE = drawOval(
  { x: 0, y: 0 },
  SCENE_BUTTON_RADIUS,
  SCENE_BUTTON_RADIUS,
)

describe.each(STORIES)('the ball in %o', function describePress(story) {
  const moments = listMoments(story)

  test('lies on the plate in every moment', function staysOnPlate() {
    const rollingMoments = moments.filter(function isOutOfHole({ seconds }) {
      return seconds > 0.3 && seconds < BALL_HOME_SECONDS - 0.2
    })

    for (const moment of rollingMoments) {
      const { middle, radius } = findBall(moment)

      // The closest place of the plate to the middle of the ball.
      const closest = {
        x: Math.min(Math.max(middle.x, 0), moment.width),
        y: Math.min(Math.max(middle.y, 0), moment.height),
        depth: Math.min(
          Math.max(middle.depth, -HALF_THICKNESS),
          HALF_THICKNESS,
        ),
      }
      const wayToPlate = Math.hypot(
        middle.x - closest.x,
        middle.y - closest.y,
        middle.depth - closest.depth,
      )

      // Around the edge it swings out a little, but it never sinks in.
      expect(wayToPlate, `${moment.seconds}`).toBeGreaterThan(radius - 0.01)
      expect(wayToPlate, `${moment.seconds}`).toBeLessThan(
        radius + HALF_THICKNESS + 0.01,
      )
    }
  })

  test('is drawn at the same place as the page under it', function fitsPage() {
    for (const moment of moments) {
      const plate = findPlate(moment)
      const boards = describeBoards(plate, moment)
      const { page, spot, middle } = findBall(moment)

      const onPlate = { ...middle, depth: HALF_THICKNESS }

      if (page == 'new') {
        onPlate.depth = -HALF_THICKNESS
      }

      const isOverEdge = middle.x < 0 || middle.y < 0 || middle.y > story.height

      if (isOverEdge) {
        continue
      }

      const seenBall = showPlatePoint(onPlate, plate, moment)
      const seenSpot = seeOnBoard(boards[page], spot)

      expect(measureWay(seenBall, seenSpot), `${moment.seconds}`).toBeLessThan(
        0.01,
      )
    }
  })

  test('changes to the other page while that one turns to the front', function changesPage() {
    const [firstOnNewPage] = moments.filter(function isOnNewPage(moment) {
      return findBall(moment).page == 'new'
    })

    if (firstOnNewPage == null) {
      throw new Error('The ball never reaches the new page')
    }

    expect(findPlate(firstOnNewPage).upright).toBeGreaterThan(0.8)
  })

  test('leaves the coming sign in the button, and never an open hole', function closesHole() {
    const awayMoments = moments.filter(function isAway({ seconds }) {
      return seconds > 0.4 && seconds < BALL_HOME_SECONDS - 0.2
    })

    const comingSign = drawSunAndMoon(Number(story.isGettingDark)).disc
    let seenButtons = 0

    for (const { seconds } of awayMoments) {
      const { art } = drawScene(ballScene, {
        ...story,
        promise: RESTING_PROMISE,
        action: { kind: 'pressed', time: seconds / SCENE_SECONDS },
      })

      for (const { shapes } of art) {
        const facePlace = shapes.findIndex(function isFace({ path }) {
          return path == BUTTON_FACE
        })

        if (facePlace != -1) {
          seenButtons += 1

          // An open hole would be drawn between the button and its sign.
          expect(shapes[facePlace + 1]?.path, `${seconds}`).toBe(comingSign)
        }
      }
    }

    expect(seenButtons).toBeGreaterThan(20)
  })

  test('starts in its hole and comes back into it', function comesHome() {
    const lastMoment = { ...story, seconds: BALL_HOME_SECONDS }

    for (const moment of [{ ...story, seconds: 0 }, lastMoment]) {
      const { spot, radius } = findBall(moment)

      expect(measureWay(spot, story.button)).toBeLessThan(0.01)
      expect(radius).toBeCloseTo(BALL_IN_HOLE)
    }
  })

  test('never jumps, and neither does the plate', function movesSmoothly() {
    const longestStep = Math.hypot(story.width, story.height) * 0.1
    let previous = moments[0]

    if (previous == null) {
      throw new Error('The scene has no moments')
    }

    for (const moment of moments) {
      const from = findBall(previous).middle
      const to = findBall(moment).middle
      const plateBefore = findPlate(previous)
      const plate = findPlate(moment)

      expect(measureWay(from, to), `${moment.seconds}`).toBeLessThan(
        longestStep,
      )
      expect(Math.abs(plate.lean - plateBefore.lean)).toBeLessThan(12)
      expect(Math.abs(plate.turn - plateBefore.turn)).toBeLessThan(12)
      previous = moment
    }
  })

  test('shows the new page straight enough to read after one second', function isReadable() {
    const settlingMoments = moments.filter(function isAfterOneSecond(moment) {
      return moment.seconds >= 1
    })

    for (const moment of settlingMoments) {
      expect(findPlate(moment).upright, `${moment.seconds}`).toBeLessThan(0.1)
    }
  })
})

test('the page hangs lower where the ball lies', function tipsUnderBall() {
  const moment = { ...PHONE, isGettingDark: true, seconds: 0.35 }
  const plate = findPlate(moment)
  const { middle } = findBall(moment)
  const otherSide = { ...middle, x: PHONE.width - middle.x }

  const underBall = showPlatePoint(middle, plate, moment)
  const acrossFromBall = showPlatePoint(otherSide, plate, moment)

  // What is further away from the eye looks smaller.
  expect(underBall.scale).toBeLessThan(acrossFromBall.scale)
})

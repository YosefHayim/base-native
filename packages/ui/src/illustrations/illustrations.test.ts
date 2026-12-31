import { createElement, isValidElement, type ReactNode } from 'react'
import { expect, test } from 'vitest'

import packageDetails from '../../package.json'
import { ANSWER_SECONDS } from './illustration/clock'
import { illustrationScenes } from './illustration/illustration'
import {
  type Motion,
  type Moves,
  readJump,
  readRelease,
  readShare,
  readSwing,
  readVisit,
  sampleMotion,
} from './illustration/motion'
import { Drawing, type IllustrationScene, Moving } from './illustration/stage'
import { type IllustrationSize, readIllustrationDesign } from './illustrations'

const everyScene = await loadEveryScene()
const scenes = Object.values(everyScene)

// The twelve that Illustration knows by name, and every scene that is
// published as a file of its own.
async function loadEveryScene() {
  const loadedScenes: Record<string, IllustrationScene> = {
    ...illustrationScenes,
  }

  for (const publishedPath of Object.keys(packageDetails.exports)) {
    if (publishedPath.startsWith('./illustration-')) {
      const [, name = ''] = publishedPath.split('./illustration-')
      const sceneFile = await import(
        `./illustration-${name}/illustration-${name}.tsx`
      )

      loadedScenes[name] = sceneFile[nameSceneExport(name)]
    }
  }

  return loadedScenes
}

// phone-update is exported as phoneUpdateScene.
function nameSceneExport(name: string) {
  const [firstWord = '', ...otherWords] = name.split('-')

  const capitalWords = otherWords.map(function startWithCapital(word) {
    return `${word.charAt(0).toUpperCase()}${word.slice(1)}`
  })

  return `${firstWord}${capitalWords.join('')}Scene`
}

interface DrawnProps {
  children?: ReactNode
  story?: Moves
  answer?: Moves
}

// Every movement in the picture itself, found by drawing it piece by piece.
function listDrawnMoves(drawing: ReactNode): Moves[] {
  if (Array.isArray(drawing)) {
    return drawing.flatMap(listDrawnMoves)
  }

  if (isValidElement<DrawnProps>(drawing) == false) {
    return []
  }

  const { type, props } = drawing
  const { children, story = {}, answer = {} } = props

  if (type == Moving) {
    const ownMoves = [story, answer].filter(function movesAtAll(moves) {
      return Object.keys(moves).length > 0
    })

    return [...ownMoves, ...listDrawnMoves(children)]
  }

  // What is drawn on one sheet moves only with the whole sheet.
  if (type == Drawing) {
    return []
  }

  if (typeof type == 'function') {
    const drawPiece = type as (props: DrawnProps) => ReactNode

    return listDrawnMoves(drawPiece(props))
  }

  return listDrawnMoves(children)
}

test('there are 40 scenes, each with its own drawing', function countsScenes() {
  const pictures = scenes.map(function readPicture(scene) {
    return scene.Picture
  })

  expect(new Set(pictures).size).toBe(40)
})

// A movement that is missing from the lists would slip past all rules below.
test('every movement in a picture is in its lists', function listsEveryMove() {
  for (const [name, scene] of Object.entries(everyScene)) {
    const { Picture, storyMoves, answerMoves } = scene

    for (const isRefused of [false, true]) {
      const drawnMoves = listDrawnMoves(
        createElement(Picture, {
          accent: '#000000',
          accentInk: '#ffffff',
          isRefused,
          isDetailed: true,
        }),
      )

      expect(drawnMoves.length).toBeGreaterThan(0)

      for (const moves of drawnMoves) {
        expect([...storyMoves, ...answerMoves], name).toContain(moves)
      }
    }
  }
})

// The furthest a part may be from its start when it starts again. Nobody sees
// less than this.
const UNSEEN = 0.05

function rest() {
  return 1
}

function stayHome() {
  return 0
}

function listMotions(moves: Moves) {
  return Object.values(moves)
}

test('a story begins again without a jump', function loopsQuietly() {
  for (const { storyMoves, roundSeconds } of scenes) {
    for (const motion of storyMoves.flatMap(listMotions)) {
      expect(Math.abs(motion(roundSeconds) - motion(0))).toBeLessThan(UNSEEN)
    }
  }
})

// The seconds at which a part is suddenly somewhere else.
function listJumps(motion: Motion, roundSeconds: number, farthestStep: number) {
  const moments = Array.from({ length: 300 }, function toSeconds(_, moment) {
    return (moment / 300) * roundSeconds
  })

  return moments.filter(function isJump(seconds) {
    return Math.abs(motion(seconds + 0.03) - motion(seconds)) > farthestStep
  })
}

test('a part that starts over elsewhere does it unseen', function hidesTheJump() {
  for (const { storyMoves, roundSeconds } of scenes) {
    for (const { moveY = rest, stretch = rest, fade = rest } of storyMoves) {
      const jumps = [
        ...listJumps(moveY, roundSeconds, 12),
        ...listJumps(stretch, roundSeconds, 0.3),
      ]

      for (const seconds of jumps) {
        expect(fade(seconds)).toBeLessThan(UNSEEN)
      }
    }
  }
})

test('a scene that stands still has every part in its place', function restsWell() {
  for (const [name, { storyMoves, answerMoves }] of Object.entries(
    everyScene,
  )) {
    // A part that nobody sees yet, such as a ball that is still to be thrown,
    // may wait anywhere.
    const seenMoves = [...storyMoves, ...answerMoves].filter(
      function isSeenAtRest({ fade = rest }) {
        return fade(0) >= UNSEEN
      },
    )

    for (const moves of seenMoves) {
      const { moveX = stayHome, moveY = stayHome, turn = stayHome } = moves

      expect(Math.abs(moveX(0)), name).toBeLessThan(UNSEEN)
      expect(Math.abs(moveY(0)), name).toBeLessThan(UNSEEN)
      expect(Math.abs(turn(0)), name).toBeLessThan(UNSEEN)
    }
  }
})

test('after a press every part is back where it was', function comesBack() {
  for (const { answerMoves } of scenes) {
    for (const motion of answerMoves.flatMap(listMotions)) {
      expect(Math.abs(motion(ANSWER_SECONDS) - motion(0))).toBeLessThan(UNSEEN)
    }
  }
})

test('a round takes between 6 and 10 seconds', function takesItsTime() {
  for (const { roundSeconds } of scenes) {
    expect(roundSeconds).toBeGreaterThanOrEqual(6)
    expect(roundSeconds).toBeLessThanOrEqual(10)
  }
})

test('nothing moves before its time', function waits() {
  const span = { start: 2, end: 3 }

  expect(readShare(1.9, span)).toBe(0)
  expect(readJump(1.9, { ...span, height: 20 })).toBeCloseTo(0)
  expect(readSwing(1.9, { ...span, size: 20, swings: 2 })).toBe(0)
})

test('a part that goes away comes back home', function visits() {
  const visit = {
    leaves: { start: 1, end: 2 },
    returns: { start: 4, end: 5 },
  }

  expect(readVisit(0, visit)).toBe(0)
  expect(readVisit(3, visit)).toBe(1)
  expect(readVisit(6, visit)).toBe(0)
})

test('a throw is highest halfway', function peaksHalfway() {
  const jump = { start: 0, end: 1, height: 30 }

  expect(readJump(0.5, jump)).toBe(-30)
  expect(readJump(0.2, jump)).toBeGreaterThan(-30)
})

test('something let go swings back less far than it was held', function calmsDown() {
  const release = { start: 0, end: 4, size: 20, swings: 2 }

  expect(readRelease(0, release)).toBe(20)
  expect(readRelease(1, release)).toBeLessThan(0)
  expect(readRelease(1, release)).toBeGreaterThan(-20)
  expect(readRelease(4, release)).toBe(0)
})

test('a phone gets the movement from its very start to its very end', function samplesTheWhole() {
  function readSeconds(seconds: number) {
    return seconds
  }

  const { shares, amounts } = sampleMotion(readSeconds, 8)

  expect(shares.at(0)).toBe(0)
  expect(shares.at(-1)).toBe(1)
  expect(amounts.at(-1)).toBe(8)
})

test('own content fits on its plate, and the plate in the picture', function fits() {
  for (const size of ['sm', 'md', 'lg'] as const) {
    const { canvas, height, plate, mark } = readIllustrationDesign(size)

    expect(mark).toBeLessThan(plate)
    expect(plate).toBeLessThan(height)
    expect(height).toBeLessThan(canvas)
  }
})

test('an unknown size is refused by name', function refusesUnknownSize() {
  const unknownSize = 'xl' as IllustrationSize

  expect(function readUnknownDesign() {
    readIllustrationDesign(unknownSize)
  }).toThrow('illustration size is unknown')
})

test('only the small picture leaves out fine parts', function staysClear() {
  expect(readIllustrationDesign('sm').isDetailed).toBe(false)
  expect(readIllustrationDesign('md').isDetailed).toBe(true)
  expect(readIllustrationDesign('lg').isDetailed).toBe(true)
})

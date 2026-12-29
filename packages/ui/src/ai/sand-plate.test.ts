import { expect, test } from 'vitest'

import { readFigureHeight } from './sand-plate-figures'
import { createSand, moveSand, type Sand } from './sand-plate-grains'
import { drawSand, SHEET_SIDE } from './sand-plate-picture'
import type { VoiceOrbState } from './voice-orb-motion'

const states: readonly VoiceOrbState[] = [
  'idle',
  'listening',
  'thinking',
  'speaking',
]

const MOST_LETTERS_ON_A_PHONE = 12_000

interface Conversation {
  state: VoiceOrbState
  level: number
  seconds: number
}

function play(sand: Sand, { state, level, seconds }: Conversation) {
  const step = 1 / 60

  for (const frame of Array(Math.round(seconds / step)).keys()) {
    moveSand(sand, { state, level, seconds: frame * step, step })
  }
}

function readShareOnStillLines(sand: Sand): number {
  const grainsOnLines = sand.grains.filter(function isOnLine(grain) {
    return Math.abs(readFigureHeight(sand.figure, grain)) < 0.35
  })

  return grainsOnLines.length / sand.grains.length
}

function countFlyingGrains(sand: Sand): number {
  const flyingGrains = sand.grains.filter(function isFlying(grain) {
    return grain.height > 0.05
  })

  return flyingGrains.length
}

// To a hundredth of the plate, so a tremble that nobody sees doesn't count.
function readPlaces(sand: Sand): string[] {
  return sand.grains.map(function readPlace(grain) {
    return `${grain.across.toFixed(2)} ${grain.deep.toFixed(2)}`
  })
}

function writeAllPaths(sand: Sand): string {
  const picture = drawSand(sand, 224)

  return [
    picture.underside,
    picture.underside,
    picture.rim,
    picture.rim,
    picture.swings,
    picture.shadows,
    picture.fine,
    picture.coarse,
    picture.airborne,
  ].join('')
}

// Every step in the text counts from the place before.
function listDots(text: string) {
  const dots = []
  let x = 0
  let y = 0

  for (const dot of text.split('m').slice(1)) {
    const [stepX = 0, stepY = 0] = dot
      .replace('h1', '')
      .replaceAll('-', ' -')
      .trim()
      .split(' ')
      .map(Number)

    x += stepX
    y += stepY
    dots.push({ x, y })
    x += 1
  }

  return dots
}

test('the sand runs to the still lines of the plate and stays there', function runsToTheLines() {
  const sand = createSand('idle')

  play(sand, { state: 'thinking', level: 0, seconds: 1.9 })

  expect(readShareOnStillLines(sand)).toBeGreaterThan(0.95)
})

test('a louder voice makes a richer figure', function hearsLoudness() {
  function readHeardFigure(level: number): number {
    const sand = createSand('idle')

    play(sand, { state: 'listening', level, seconds: 3 })

    return sand.figure.n + sand.figure.m
  }

  expect(readHeardFigure(0.3)).toBeGreaterThan(readHeardFigure(0))
  expect(readHeardFigure(0.9)).toBeGreaterThan(readHeardFigure(0.3))
})

test('the voice throws sand up, and a pause still moves a little of it', function movesInPauses() {
  for (const state of ['listening', 'speaking'] as const) {
    const sand = createSand('idle')

    play(sand, { state, level: 0.8, seconds: 3 })
    const flyingInWords = countFlyingGrains(sand)

    play(sand, { state, level: 0, seconds: 3 })
    const placesBefore = readPlaces(sand)

    play(sand, { state, level: 0, seconds: 0.8 })
    const placesAfter = readPlaces(sand)

    expect(placesAfter).not.toEqual(placesBefore)
    expect(flyingInWords).toBeGreaterThan(countFlyingGrains(sand))
  }
})

test('after speaking the sand lies as the hand threw it', function liesDownAgain() {
  const sand = createSand('idle')

  play(sand, { state: 'speaking', level: 0.7, seconds: 2 })
  play(sand, { state: 'idle', level: 0, seconds: 2.5 })

  const farFromHome = sand.grains.filter(function isFarFromHome(grain) {
    const { thrownPlace } = grain

    return (
      Math.hypot(
        grain.across - thrownPlace.across,
        grain.deep - thrownPlace.deep,
      ) > 0.25
    )
  })

  expect(farFromHome).toHaveLength(0)
  expect(countFlyingGrains(sand)).toBe(0)
})

test('every state stays inside its frame and light enough for a phone', function staysInsideAndLight() {
  for (const state of states) {
    for (const stateBefore of states) {
      const sand = createSand(stateBefore)

      for (const seconds of Array<number>(16).fill(0.25)) {
        play(sand, { state, level: 1, seconds })

        const { airborne, coarse, fine } = drawSand(sand, 224)

        const dots = [
          ...listDots(airborne),
          ...listDots(coarse),
          ...listDots(fine),
        ]

        const dotsOutsideFrame = dots.filter(function isOutsideFrame(dot) {
          const isInsideFrame =
            Math.min(dot.x, dot.y) > 0 && Math.max(dot.x, dot.y) < SHEET_SIDE

          return isInsideFrame == false
        })

        expect(dotsOutsideFrame).toEqual([])
        expect(writeAllPaths(sand).length).toBeLessThan(MOST_LETTERS_ON_A_PHONE)
      }
    }
  }
}, 30_000)

test('with less motion every state still shows a picture of its own', function showsFourPictures() {
  const pictures = states.map(function drawStill(state) {
    return drawSand(createSand(state), 136).coarse
  })

  expect(new Set(pictures).size).toBe(4)
  expect(pictures).not.toContain('')
})

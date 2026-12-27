import { expect, test } from 'vitest'

import {
  collectDrops,
  createPuddle,
  drawPuddle,
  movePuddle,
  type Puddle,
  SHEET_SIDE,
} from './mercury-drops'
import type { VoiceOrbState } from './voice-orb-motion'

const states: readonly VoiceOrbState[] = [
  'idle',
  'listening',
  'thinking',
  'speaking',
]

const MOST_LETTERS_ON_A_PHONE = 12_000
const HALF_SHADOW_WIDTH = 105

interface Conversation {
  state: VoiceOrbState
  level: number
  seconds: number
}

function play(puddle: Puddle, { state, level, seconds }: Conversation) {
  const step = 1 / 60

  for (const frame of Array(Math.round(seconds / step)).keys()) {
    movePuddle(puddle, { state, level, seconds: frame * step, step })
  }
}

function countLetters(puddle: Puddle): number {
  const { shadow, outline, shades, panes, rings } = drawPuddle(puddle)
  const ringLines = rings.map(function readLines(ring) {
    return ring.light + ring.shade
  })

  return [shadow, outline, panes, ...shades, ...ringLines].join('').length
}

function readClearestRing(puddle: Puddle): number {
  const opacities = drawPuddle(puddle).rings.map(function readOpacity(ring) {
    return ring.opacity
  })

  return Math.max(0, ...opacities)
}

function readRoundness(puddle: Puddle): number {
  return collectDrops(puddle)[0]?.roundness ?? 0
}

function readFarthestReach(puddle: Puddle): number {
  const reaches = collectDrops(puddle).map(function readReach(drop) {
    const fromMiddle = Math.abs(drop.x - SHEET_SIDE / 2)

    return fromMiddle + drop.radius * (1 + Math.abs(drop.star))
  })

  return Math.max(...reaches)
}

test('the metal stands up as soon as it listens, before the first word', function showsThatItListens() {
  const puddle = createPuddle('idle')

  play(puddle, { state: 'idle', level: 0, seconds: 1 })

  const roundnessAtRest = readRoundness(puddle)

  play(puddle, { state: 'listening', level: 0, seconds: 1 })
  expect(readRoundness(puddle)).toBeGreaterThan(roundnessAtRest * 1.5)
})

test('a louder voice bends the drop farther', function bendsWithTheVoice() {
  function readWidestStar(level: number): number {
    const puddle = createPuddle('idle')
    let widestStar = 0

    for (const seconds of Array<number>(60).fill(1 / 30)) {
      play(puddle, { state: 'listening', level, seconds })

      const star = Math.abs(collectDrops(puddle)[0]?.star ?? 0)

      widestStar = Math.max(widestStar, star)
    }

    return widestStar
  }

  expect(readWidestStar(0.3)).toBeGreaterThan(readWidestStar(0))
  expect(readWidestStar(0.9)).toBeGreaterThan(readWidestStar(0.3))
})

test('a voice sends rings over the metal, clearer when it is louder', function sendsRings() {
  const puddle = createPuddle('idle')

  play(puddle, { state: 'idle', level: 0, seconds: 1 })
  expect(readClearestRing(puddle)).toBe(0)

  const quietPuddle = createPuddle('idle')
  const loudPuddle = createPuddle('idle')

  play(quietPuddle, { state: 'listening', level: 0.1, seconds: 2 })
  play(loudPuddle, { state: 'listening', level: 0.9, seconds: 2 })

  expect(readClearestRing(quietPuddle)).toBeGreaterThan(0.1)
  expect(readClearestRing(loudPuddle)).toBeGreaterThan(
    readClearestRing(quietPuddle) * 1.5,
  )
})

test('the metal splits to think and is one drop again at rest', function splitsAndMeltsTogether() {
  const puddle = createPuddle('idle')

  expect(collectDrops(puddle)).toHaveLength(1)

  play(puddle, { state: 'thinking', level: 0, seconds: 4 })
  expect(collectDrops(puddle).length).toBeGreaterThan(3)

  play(puddle, { state: 'idle', level: 0, seconds: 3 })
  expect(collectDrops(puddle)).toHaveLength(1)
})

test('every state stays inside its frame and light enough for a phone', function staysInsideAndLight() {
  for (const state of states) {
    const puddle = createPuddle(state)

    for (const seconds of Array<number>(360).fill(1 / 30)) {
      play(puddle, { state, level: 1, seconds })

      expect(readFarthestReach(puddle) + HALF_SHADOW_WIDTH).toBeLessThan(
        SHEET_SIDE / 2,
      )
      expect(countLetters(puddle)).toBeLessThan(MOST_LETTERS_ON_A_PHONE)
    }
  }
})

test('with less motion every state still shows a picture of its own', function showsFourPictures() {
  const pictures = states.map(function drawStill(state) {
    return drawPuddle(createPuddle(state)).outline
  })

  expect(new Set(pictures).size).toBe(4)
  expect(pictures).not.toContain('')
})

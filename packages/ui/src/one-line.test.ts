import { expect, test } from 'vitest'

import { createHand, drawHand, type Hand, moveHand } from './one-line-hand'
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

function play(hand: Hand, { state, level, seconds }: Conversation) {
  const step = 1 / 60

  for (const frame of Array(Math.round(seconds / step)).keys()) {
    moveHand(hand, { state, level, seconds: frame * step, step })
  }
}

function countPieces(hand: Hand): number {
  return drawHand(hand, 224).line.split('M').length - 1
}

function readFarthestReach(hand: Hand): number {
  const reaches = hand.points.map(function readReach(point) {
    return Math.max(Math.abs(point.x), Math.abs(point.y))
  })

  return Math.max(...reaches)
}

function readGapBetweenEnds(hand: Hand): number {
  const start = hand.points[0]
  const end = hand.points.at(-1)

  if (start == null || end == null) {
    return Number.POSITIVE_INFINITY
  }

  return Math.hypot(end.x - start.x, end.y - start.y)
}

test('the line is one piece at rest and goes under itself in a loud voice', function weavesWithTheVoice() {
  const hand = createHand('idle')

  play(hand, { state: 'listening', level: 0, seconds: 1 })
  expect(countPieces(hand)).toBe(1)

  play(hand, { state: 'listening', level: 0.9, seconds: 1.5 })
  expect(countPieces(hand)).toBeGreaterThan(20)
})

test('the line stays closed while it goes from the circle to a knot', function staysClosed() {
  const hand = createHand('idle')

  for (const seconds of Array<number>(30).fill(0.1)) {
    play(hand, { state: 'thinking', level: 0, seconds })
    expect(readGapBetweenEnds(hand)).toBeLessThan(0.1)
  }
})

test('a louder voice writes taller letters, and silence draws the line on', function writesTheVoice() {
  function readHeight(level: number): number {
    const hand = createHand('idle')

    play(hand, { state: 'speaking', level, seconds: 5 })

    const heights = hand.points.map(function readY(point) {
      return point.y
    })

    return Math.max(...heights) - Math.min(...heights)
  }

  expect(readHeight(0)).toBeLessThan(0.01)
  expect(readHeight(0.2)).toBeGreaterThan(0.5)
  expect(readHeight(0.6)).toBeGreaterThan(readHeight(0.2))
})

test('after speaking the line closes to a circle again', function closesAgain() {
  const hand = createHand('speaking')

  play(hand, { state: 'speaking', level: 0.7, seconds: 2 })
  play(hand, { state: 'idle', level: 0, seconds: 1.5 })

  expect(readGapBetweenEnds(hand)).toBeLessThan(0.05)
  expect(countPieces(hand)).toBe(1)
})

test('every state stays inside its frame and light enough for a phone', function staysInsideAndLight() {
  for (const state of states) {
    const hand = createHand(state)

    for (const seconds of Array<number>(40).fill(0.3)) {
      play(hand, { state, level: 1, seconds })

      const picture = drawHand(hand, 224)
      const letters = picture.line.length + picture.bright.length

      expect(readFarthestReach(hand)).toBeLessThan(1)
      expect(letters).toBeLessThan(MOST_LETTERS_ON_A_PHONE)
    }
  }
})

test('with less motion every state still shows a picture of its own', function showsFourPictures() {
  const pictures = states.map(function drawStill(state) {
    return drawHand(createHand(state), 136).line
  })

  expect(new Set(pictures).size).toBe(4)
  expect(pictures).not.toContain('')
})

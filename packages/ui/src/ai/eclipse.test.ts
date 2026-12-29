import { expect, test } from 'vitest'

import {
  type Corona,
  createCorona,
  drawCorona,
  moveCorona,
} from './eclipse-corona'
import type { VoiceOrbState } from './voice-orb-motion'

const states: readonly VoiceOrbState[] = [
  'idle',
  'listening',
  'thinking',
  'speaking',
]

const MOST_LETTERS_ON_A_PHONE = 12_000
const LARGE_SIDE = 224
const SMALL_SIDE = 48
// From the middle to the edge of the frame, in widths of the moon, without the
// moon itself.
const ROOM_AROUND_MOON = 1.28

interface Conversation {
  state: VoiceOrbState
  level: number
  seconds: number
}

function play(corona: Corona, { state, level, seconds }: Conversation) {
  const step = 1 / 60

  for (const frame of Array(Math.round(seconds / step)).keys()) {
    moveCorona(corona, { state, level, seconds: frame * step, step })
  }
}

function countArches(corona: Corona): number {
  return drawCorona(corona, LARGE_SIDE).archedRays.split('s').length - 1
}

function readAverageLength({ lengths }: Corona): number {
  const allLengths = lengths.reduce(function addLength(sum, length) {
    return sum + length
  }, 0)

  return allLengths / lengths.length
}

test('a louder voice pulls the light out farther', function followsTheVoice() {
  function readLight(state: VoiceOrbState, level: number): number {
    const corona = createCorona('idle')

    play(corona, { state, level, seconds: 2 })

    return readAverageLength(corona)
  }

  expect(readLight('listening', 0.4)).toBeGreaterThan(readLight('listening', 0))
  expect(readLight('listening', 0.9)).toBeGreaterThan(
    readLight('listening', 0.4),
  )
  expect(readLight('speaking', 0.9)).toBeGreaterThan(readLight('speaking', 0.1))
})

test('only thinking bends the light into arches', function bendsToThink() {
  const corona = createCorona('idle')

  play(corona, { state: 'speaking', level: 0.8, seconds: 2 })
  expect(countArches(corona)).toBe(0)

  play(corona, { state: 'thinking', level: 0, seconds: 2 })
  expect(countArches(corona)).toBeGreaterThan(10)

  play(corona, { state: 'idle', level: 0, seconds: 2 })
  expect(countArches(corona)).toBe(0)
})

test('a small drawing has fewer and heavier rays', function staysClearWhenSmall() {
  const corona = createCorona('speaking')
  const small = drawCorona(corona, SMALL_SIDE)
  const large = drawCorona(corona, LARGE_SIDE)

  expect(small.openRays.length).toBeLessThan(large.openRays.length / 2)
  expect(small.rayWidth).toBeGreaterThan(large.rayWidth)
})

test('every state stays inside its frame and light enough for a phone', function staysInsideAndLight() {
  for (const state of states) {
    const corona = createCorona(state)

    for (const seconds of Array<number>(40).fill(0.3)) {
      play(corona, { state, level: 1, seconds })

      const picture = drawCorona(corona, LARGE_SIDE)
      const { openRays, archedRays, beads, flare } = picture
      const letters = [openRays, archedRays, beads, flare].join('').length

      expect(Math.max(...corona.lengths)).toBeLessThan(ROOM_AROUND_MOON)
      expect(letters).toBeLessThan(MOST_LETTERS_ON_A_PHONE)
    }
  }
})

test('with less motion every state still shows a picture of its own', function showsFourPictures() {
  const pictures = states.map(function drawStill(state) {
    return drawCorona(createCorona(state), LARGE_SIDE).openRays
  })

  expect(new Set(pictures).size).toBe(4)
  expect(pictures).not.toContain('')
})

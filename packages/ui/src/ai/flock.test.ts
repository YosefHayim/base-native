import { expect, test } from 'vitest'

import { createFlock, type FlockOfBirds, moveFlock } from './flock-birds'
import { drawFlock } from './flock-picture'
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

function play(flock: FlockOfBirds, { state, level, seconds }: Conversation) {
  const step = 1 / 60

  for (const frame of Array(Math.round(seconds / step)).keys()) {
    moveFlock(flock, { state, level, seconds: frame * step, step })
  }
}

function countBirds(flock: FlockOfBirds, side: number): number {
  const picture = drawFlock(flock, side)
  const birds = picture.tones.join('') + picture.leader

  return birds.split('M').length - 1
}

function countSittingBirds(flock: FlockOfBirds): number {
  const sittingBirds = flock.birds.filter(function isSitting(bird) {
    return bird.openness < 0.1
  })

  return sittingBirds.length
}

function readMiddleHeight(flock: FlockOfBirds): number {
  const heights = flock.birds.reduce(function addHeight(sum, bird) {
    return sum + bird.y
  }, 0)

  return heights / flock.birds.length
}

test('every bird leaves the wires for a voice and comes back to rest', function leavesAndReturns() {
  const flock = createFlock('idle')

  expect(countSittingBirds(flock)).toBe(flock.birds.length)

  play(flock, { state: 'listening', level: 0.5, seconds: 2 })
  expect(countSittingBirds(flock)).toBe(0)

  play(flock, { state: 'idle', level: 0, seconds: 4 })
  expect(countSittingBirds(flock)).toBeGreaterThanOrEqual(
    flock.birds.length - 1,
  )
})

test('a louder voice pulls the listening birds closer', function comesCloser() {
  const quietFlock = createFlock('idle')
  const loudFlock = createFlock('idle')

  play(quietFlock, { state: 'listening', level: 0.05, seconds: 3 })
  play(loudFlock, { state: 'listening', level: 1, seconds: 3 })

  expect(readMiddleHeight(loudFlock)).toBeGreaterThan(
    readMiddleHeight(quietFlock) + 0.05,
  )
})

test('every listening bird looks down at the voice', function looksAtTheVoice() {
  const flock = createFlock('idle')

  play(flock, { state: 'listening', level: 0.5, seconds: 3 })

  for (const bird of flock.birds) {
    expect(bird.aheadY).toBeGreaterThan(0.3)
  }
})

test('a small drawing shows fewer birds, so each one can be read', function showsFewerBirds() {
  const flock = createFlock('idle')

  expect(countBirds(flock, 224)).toBe(96)
  expect(countBirds(flock, 136)).toBe(96)
  expect(countBirds(flock, 64)).toBe(32)
})

test('every state stays inside its frame and light enough for a phone', function staysInsideAndLight() {
  for (const state of states) {
    const flock = createFlock(state)

    for (const seconds of Array<number>(40).fill(0.3)) {
      play(flock, { state, level: 1, seconds })

      const picture = drawFlock(flock, 224)
      const letters =
        picture.tones.join('').length +
        picture.leader.length +
        picture.wires.length

      const reaches = flock.birds.map(function readReach(bird) {
        return Math.max(Math.abs(bird.x), Math.abs(bird.y))
      })

      expect(Math.max(...reaches)).toBeLessThan(0.96)
      expect(letters).toBeLessThan(MOST_LETTERS_ON_A_PHONE)
    }
  }
})

test('with less motion every state still shows a picture of its own', function showsFourPictures() {
  const pictures = states.map(function drawStill(state) {
    return drawFlock(createFlock(state), 136).tones.join('')
  })

  expect(new Set(pictures).size).toBe(4)
})

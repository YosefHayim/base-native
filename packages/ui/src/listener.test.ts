import { expect, test } from 'vitest'

import {
  createMind,
  type Mind,
  measureBlink,
  moveMind,
  type Place,
} from './listener-mind'
import {
  drawListener,
  LISTENER_SHEET_SIDE,
  type ListenerPicture,
} from './listener-picture'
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
  lookAt?: Place
}

function play(mind: Mind, conversation: Conversation) {
  const { state, level, seconds, lookAt = null } = conversation
  const step = 1 / 60

  for (const frame of Array(Math.round(seconds / step)).keys()) {
    moveMind(mind, { state, level, seconds: frame * step, step, lookAt })
  }
}

function countLetters(picture: ListenerPicture): number {
  return Object.values(picture).flat().join('').length
}

function listBodyPlaces(picture: ListenerPicture): number[] {
  const [start = '', steps = ''] = picture.body.slice(1).split('l')
  let [x = 0, y = 0] = start.split(' ').map(Number)
  const places = [x, y]

  for (const [index, distance] of steps
    .trim()
    .split(' ')
    .map(Number)
    .entries()) {
    if (index % 2 == 0) {
      x += distance
      places.push(x)
    } else {
      y += distance
      places.push(y)
    }
  }

  return places
}

test('it looks at the pointer, the eyes first and the head after them', function followsThePointer() {
  const mind = createMind('idle')
  const lookAt = { x: 6, y: -4 }

  play(mind, { state: 'idle', level: 0, seconds: 0.15, lookAt })
  expect(mind.springs.eyesRight.value).toBeGreaterThan(
    mind.springs.headRight.value * 2,
  )

  play(mind, { state: 'idle', level: 0, seconds: 1.5, lookAt })
  expect(mind.springs.headRight.value).toBeGreaterThan(0.3)
  expect(mind.springs.headUp.value).toBeGreaterThan(0.2)
})

test('it never turns its face away, however far the pointer is', function keepsItsFace() {
  const mind = createMind('idle')

  play(mind, {
    state: 'idle',
    level: 0,
    seconds: 3,
    lookAt: { x: 900, y: 900 },
  })

  expect(mind.springs.eyesRight.value).toBeLessThan(0.8)
  expect(mind.springs.eyesUp.value).toBeGreaterThan(-0.6)
})

test('the pupils open with a louder voice', function hearsLoudness() {
  const quietMind = createMind('listening')
  const loudMind = createMind('listening')

  play(quietMind, { state: 'listening', level: 0.1, seconds: 1 })
  play(loudMind, { state: 'listening', level: 0.9, seconds: 1 })

  expect(loudMind.springs.pupil.value).toBeGreaterThan(
    quietMind.springs.pupil.value + 0.3,
  )
})

test('it nods once after a sentence', function nodsOnce() {
  const mind = createMind('listening')

  play(mind, { state: 'listening', level: 0.7, seconds: 1 })

  const upBeforeNod = mind.springs.headUp.value
  let nodCount = 0
  let wasDown = false

  for (const seconds of Array<number>(180).fill(1 / 60)) {
    play(mind, { state: 'listening', level: 0, seconds })

    const isDown = mind.springs.headUp.value < upBeforeNod - 0.1

    if (isDown && wasDown == false) {
      nodCount += 1
    }

    wasDown = isDown
  }

  expect(nodCount).toBe(1)
})

test('it blinks when the talk changes, and opens its eyes again', function blinksOnChange() {
  const mind = createMind('idle')

  play(mind, { state: 'listening', level: 0, seconds: 0.12 })
  expect(measureBlink(mind)).toBeGreaterThan(0.8)

  play(mind, { state: 'listening', level: 0, seconds: 0.5 })
  expect(measureBlink(mind)).toBe(0)
})

test('the thought shows only while it thinks', function showsTheThought() {
  const mind = createMind('idle')

  expect(drawListener(mind).thought).toBe('')

  play(mind, { state: 'thinking', level: 0, seconds: 1.5 })
  expect(drawListener(mind).thought).not.toBe('')

  play(mind, { state: 'speaking', level: 0.5, seconds: 2 })
  expect(drawListener(mind).thought).toBe('')
})

test('every state stays inside its frame and light enough for a phone', function staysInsideAndLight() {
  for (const state of states) {
    const mind = createMind('idle')

    for (const seconds of Array<number>(40).fill(0.2)) {
      play(mind, { state, level: 1, seconds })

      const picture = drawListener(mind)
      const places = listBodyPlaces(picture)

      expect(Math.min(...places)).toBeGreaterThanOrEqual(0)
      expect(Math.max(...places)).toBeLessThanOrEqual(LISTENER_SHEET_SIDE)
      expect(countLetters(picture)).toBeLessThan(MOST_LETTERS_ON_A_PHONE)
    }
  }
})

test('with less motion every state still shows a picture of its own', function showsFourPictures() {
  const pictures = states.map(function drawStill(state) {
    return drawListener(createMind(state)).lids
  })

  expect(new Set(pictures).size).toBe(4)
  expect(pictures).not.toContain('')
})

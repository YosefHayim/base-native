import { expect, test } from 'vitest'

import {
  createNeedleField,
  moveNeedles,
  type NeedleField,
  readRestingTurn,
} from './compass-field-needles'
import { drawNeedles, SHEET_SIDE } from './compass-field-picture'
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

function play(field: NeedleField, { state, level, seconds }: Conversation) {
  const step = 1 / 60

  for (const frame of Array(Math.round(seconds / step)).keys()) {
    moveNeedles(field, { state, level, seconds: frame * step, step })
  }
}

function countNeedlesPointingUp(field: NeedleField): number {
  const needlesPointingUp = field.needles.filter(function isPointingUp(needle) {
    return Math.sin(needle.turn) < -0.5
  })

  return needlesPointingUp.length
}

function readBrightness(field: NeedleField): number {
  const glows = field.needles.map(function readGlow(needle) {
    return needle.glow
  })

  return Math.max(...glows)
}

function readFastestTurn(field: NeedleField): number {
  const speeds = field.needles.map(function readSpeed(needle) {
    return Math.abs(needle.turnSpeed)
  })

  return Math.max(...speeds)
}

// Every needle is one step to its tip and two steps back to the pivot.
function listTips(text: string) {
  const tips = []
  let x = 0
  let y = 0

  for (const needle of text.split('m').slice(1)) {
    const [toTip = ''] = needle.split('l')
    const [stepX = 0, stepY = 0] = toTip
      .replaceAll('-', ' -')
      .trim()
      .split(' ')
      .map(Number)

    x += stepX
    y += stepY
    tips.push({ x, y })
  }

  return tips
}

test('at rest all needles point north, and the voice turns them to itself', function turnsToTheVoice() {
  const field = createNeedleField('idle')

  play(field, { state: 'idle', level: 0, seconds: 2 })
  expect(countNeedlesPointingUp(field)).toBe(field.needles.length)

  play(field, { state: 'listening', level: 0.3, seconds: 2 })
  expect(countNeedlesPointingUp(field)).toBe(0)

  play(field, { state: 'idle', level: 0, seconds: 2.5 })
  expect(countNeedlesPointingUp(field)).toBe(field.needles.length)
})

test('at rest all needles point where the app says, and swing over to a new place', function pointsToAPlace() {
  const field = createNeedleField('idle', 180)

  play(field, { state: 'idle', level: 0, seconds: 1 })
  expect(countNeedlesPointingUp(field)).toBe(0)

  field.restingTurn = readRestingTurn(0)
  play(field, { state: 'idle', level: 0, seconds: 2.5 })
  expect(countNeedlesPointingUp(field)).toBe(field.needles.length)
})

test('a louder voice lights more of the needles', function lightsWithTheVoice() {
  for (const state of ['listening', 'speaking'] as const) {
    const field = createNeedleField('idle')

    play(field, { state, level: 0, seconds: 2 })
    expect(readBrightness(field)).toBeLessThan(0.01)

    play(field, { state, level: 0.2, seconds: 2 })
    const quietBrightness = readBrightness(field)

    play(field, { state, level: 0.6, seconds: 2 })
    expect(readBrightness(field)).toBeGreaterThan(quietBrightness)
    expect(quietBrightness).toBeGreaterThan(0.1)
  }
})

test('the needles keep moving while the voice pauses', function movesInPauses() {
  for (const state of ['listening', 'speaking'] as const) {
    const field = createNeedleField('idle')

    play(field, { state, level: 0, seconds: 4 })

    expect(readFastestTurn(field)).toBeGreaterThan(0.4)
  }
})

test('every state stays inside its frame and light enough for a phone', function staysInsideAndLight() {
  for (const state of states) {
    for (const stateBefore of states) {
      const field = createNeedleField(stateBefore)

      for (const [moment, seconds] of Array<number>(20).fill(0.2).entries()) {
        // Loud words with breaks light many needles only half, which costs most.
        play(field, { state, level: Math.abs(Math.cos(moment)), seconds })

        const { pointing, trailing, lit } = drawNeedles(field, 224)
        const letters = pointing.length + trailing.length + lit.length

        for (const tip of [...listTips(pointing), ...listTips(trailing)]) {
          expect(Math.min(tip.x, tip.y)).toBeGreaterThan(0)
          expect(Math.max(tip.x, tip.y)).toBeLessThan(SHEET_SIDE)
        }

        expect(letters).toBeLessThan(MOST_LETTERS_ON_A_PHONE)
      }
    }
  }
})

test('with less motion every state still shows a picture of its own', function showsFourPictures() {
  const pictures = states.map(function drawStill(state) {
    return drawNeedles(createNeedleField(state), 136).pointing
  })

  expect(new Set(pictures).size).toBe(4)
  expect(pictures).not.toContain('')
})

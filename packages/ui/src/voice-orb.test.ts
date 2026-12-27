import { expect, test } from 'vitest'

import { pickStateAfterPress } from './voice-drawing'
import {
  limitLevel,
  pickLevelMilliseconds,
  pickLight,
  pickOpenness,
  pickRingDegrees,
  pickShares,
  type VoiceOrbState,
  WOVEN_SIZE,
} from './voice-orb-motion'

const states: readonly VoiceOrbState[] = [
  'idle',
  'listening',
  'thinking',
  'speaking',
]

function movesWithTheVoice(state: VoiceOrbState): boolean {
  const quiet = { state, level: 0 }
  const loud = { state, level: 1 }

  return (
    pickOpenness(loud) > pickOpenness(quiet) &&
    pickLight(loud) > pickLight(quiet)
  )
}

function standsStillInTheVoice(state: VoiceOrbState): boolean {
  const quiet = { state, level: 0 }
  const loud = { state, level: 1 }

  return (
    pickOpenness(loud) == pickOpenness(quiet) &&
    pickLight(loud) == pickLight(quiet)
  )
}

test('a voice opens and lights the orb only while it listens or speaks', function followsTheVoice() {
  expect(states.filter(movesWithTheVoice)).toEqual(['listening', 'speaking'])
  expect(states.filter(standsStillInTheVoice)).toEqual(['idle', 'thinking'])
})

test('a level outside 0 to 1 counts as the nearest end', function limitsTheLevel() {
  expect(limitLevel(-160)).toBe(0)
  expect(limitLevel(1.7)).toBe(1)
  expect(limitLevel(0.4)).toBe(0.4)
  expect(pickOpenness({ state: 'listening', level: 9 })).toBe(
    pickOpenness({ state: 'listening', level: 1 }),
  )
})

test('the opened petals stay inside the frame at the loudest voice', function staysInside() {
  const loudestOpenness = pickOpenness({ state: 'listening', level: 1 })
  const petalReach = WOVEN_SIZE * (1 + loudestOpenness)

  expect(petalReach).toBeLessThan(1)
})

test('a louder voice shows sooner than a quieter one sinks', function risesFasterThanItFalls() {
  const rise = pickLevelMilliseconds({ previousLevel: 0.2, nextLevel: 0.9 })
  const fall = pickLevelMilliseconds({ previousLevel: 0.9, nextLevel: 0.2 })

  expect(rise).toBeLessThan(100)
  expect(fall).toBeGreaterThan(rise * 3)
})

test('the arrangements of every state add up to one whole orb', function sharesAreWhole() {
  for (const state of states) {
    const { woven, inward, outward } = pickShares(state)

    expect(woven + inward + outward).toBe(1)
  }
})

test('no two rings of the weave point the same way', function weavesEvenly() {
  for (const ringCount of [11, 15, 19]) {
    const directions = new Set<number>()

    for (const ringIndex of Array(ringCount).keys()) {
      const degrees = pickRingDegrees(ringIndex, ringCount) % 180

      directions.add(Math.round(degrees * 100))
    }

    expect(directions.size).toBe(ringCount)
  }
})

test('a press starts listening, and in any other state it stops', function pressStartsAndStops() {
  expect(states.map(pickStateAfterPress)).toEqual([
    'listening',
    'idle',
    'idle',
    'idle',
  ])
})

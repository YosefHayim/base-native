import { describe, expect, test } from 'vitest'

import {
  type LeaderboardPlayer,
  rankPlayers,
  readPodiumStart,
} from './leaderboard-rules'

const runners: readonly LeaderboardPlayer[] = [
  { id: 'ines', name: 'Ines', points: 310 },
  { id: 'tomas', name: 'Tomas', points: 420 },
  { id: 'aya', name: 'Aya', points: 310 },
  { id: 'jonas', name: 'Jonas', points: 180 },
]

describe('ranks', function describeRanks() {
  test('the most points come first, whatever order the app sends', function sorts() {
    const names = rankPlayers(runners).map(function readName(player) {
      return player.name
    })

    expect(names).toEqual(['Tomas', 'Ines', 'Aya', 'Jonas'])
  })

  test('equal points share a rank and the next one is skipped', function shares() {
    const ranks = rankPlayers(runners).map(function readRank(player) {
      return player.rank
    })

    expect(ranks).toEqual([1, 2, 2, 4])
  })
})

test('the first stands between the second and the third', function standsInTheMiddle() {
  expect(readPodiumStart(1, 100)).toBe(0)
  expect(readPodiumStart(0, 100)).toBe(100)
  expect(readPodiumStart(2, 100)).toBe(200)
})

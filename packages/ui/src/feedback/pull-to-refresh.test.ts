import { describe, expect, test } from 'vitest'

import { pickPullPhase } from './pull-to-refresh'

function staysIdleBeforeTheFingerMoves() {
  const phase = pickPullPhase({
    distance: 0,
    threshold: 64,
    isFingerDown: true,
    isRefreshing: false,
    isFinished: false,
  })

  expect(phase).toBe('idle')
}

function marksPullingUnderTheReadyDistance() {
  const phase = pickPullPhase({
    distance: 32,
    threshold: 64,
    isFingerDown: true,
    isRefreshing: false,
    isFinished: false,
  })

  expect(phase).toBe('pulling')
}

function marksReadyAtTheReadyDistance() {
  const phase = pickPullPhase({
    distance: 64,
    threshold: 64,
    isFingerDown: true,
    isRefreshing: false,
    isFinished: false,
  })

  expect(phase).toBe('ready')
}

function marksReadyPastTheReadyDistance() {
  const phase = pickPullPhase({
    distance: 96,
    threshold: 64,
    isFingerDown: true,
    isRefreshing: false,
    isFinished: false,
  })

  expect(phase).toBe('ready')
}

function returnsIdleWhenTheFingerLiftsEarly() {
  const phase = pickPullPhase({
    distance: 32,
    threshold: 64,
    isFingerDown: false,
    isRefreshing: false,
    isFinished: false,
  })

  expect(phase).toBe('idle')
}

function staysRefreshingWhileTheLoadRuns() {
  const phase = pickPullPhase({
    distance: 64,
    threshold: 64,
    isFingerDown: false,
    isRefreshing: true,
    isFinished: false,
  })

  expect(phase).toBe('refreshing')
}

function staysRefreshingWhileTheFingerIsStillDown() {
  const phase = pickPullPhase({
    distance: 20,
    threshold: 64,
    isFingerDown: true,
    isRefreshing: true,
    isFinished: false,
  })

  expect(phase).toBe('refreshing')
}

function marksDoneWhenTheLoadFinishes() {
  const phase = pickPullPhase({
    distance: 64,
    threshold: 64,
    isFingerDown: false,
    isRefreshing: true,
    isFinished: true,
  })

  expect(phase).toBe('done')
}

function describePickPullPhase() {
  test('stays idle before the finger moves', staysIdleBeforeTheFingerMoves)
  test(
    'marks pulling under the ready distance',
    marksPullingUnderTheReadyDistance,
  )
  test('marks ready at the ready distance', marksReadyAtTheReadyDistance)
  test('marks ready past the ready distance', marksReadyPastTheReadyDistance)
  test(
    'returns idle when the finger lifts early',
    returnsIdleWhenTheFingerLiftsEarly,
  )
  test('stays refreshing while the load runs', staysRefreshingWhileTheLoadRuns)
  test(
    'stays refreshing while the finger is still down',
    staysRefreshingWhileTheFingerIsStillDown,
  )
  test('marks done when the load finishes', marksDoneWhenTheLoadFinishes)
}

describe('pickPullPhase', describePickPullPhase)

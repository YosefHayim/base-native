import { describe, expect, test } from 'vitest'

import {
  findFanPlace,
  findHeight,
  findNeighbour,
  isPulledFarEnough,
  measurePile,
  readSpread,
} from './photo-pile-places'

const phonePile = measurePile({
  stageWidth: 300,
  restWidth: 144,
})

function openPhotoFitsTheStage() {
  expect(phonePile.printWidth).toBeLessThanOrEqual(300 - 24)
}

function fanStaysOnTheStage() {
  const restWidth = phonePile.printWidth * phonePile.restScale
  const last = findFanPlace({ position: 11, total: 12, measures: phonePile })

  expect(last.x + restWidth / 2).toBeLessThan(150)
}

function dragOpensAndFolds() {
  expect(readSpread(false, -50, 100)).toBe(0.5)
  expect(readSpread(false, 300, 100)).toBe(1)
  expect(readSpread(true, 25, 100)).toBe(0.75)
}

function onlyALongPullPutsBack() {
  expect(isPulledFarEnough(63)).toBe(false)
  expect(isPulledFarEnough(64)).toBe(true)
  expect(isPulledFarEnough(-200)).toBe(false)
}

function arrowsStopAtTheEnds() {
  expect(findNeighbour(6, 'ArrowRight', 7)).toBe(6)
  expect(findNeighbour(0, 'ArrowLeft', 7)).toBe(0)
  expect(findNeighbour(2, 'End', 7)).toBe(6)
  expect(findNeighbour(2, 'a', 7)).toBeNull()
}

function photoPutBackLiesInItsPlace() {
  const closing = { order: 2, isOpen: false, isLanding: true }
  const nextToTop = 99

  expect(findHeight({ ...closing, isMotionReduced: false })).toBe(nextToTop)
  // Without movement there is no landing to wait for.
  expect(findHeight({ ...closing, isMotionReduced: true })).toBe(2)
}

describe('photo pile', function describePhotoPile() {
  test(
    'a photo put back returns to its place, at once with less motion',
    photoPutBackLiesInItsPlace,
  )
  test('an open photo fits a narrow stage', openPhotoFitsTheStage)
  test('a fan of twelve stays on the stage', fanStaysOnTheStage)
  test('a drag opens a closed pile and folds a fan', dragOpensAndFolds)
  test('only a long pull down puts a photo back', onlyALongPullPutsBack)
  test('arrow keys stop at the first and last photo', arrowsStopAtTheEnds)
})

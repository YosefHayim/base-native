import { describe, expect, test } from 'vitest'

import { stepPicturePlace } from './image-viewer'

function movesLaterFromTheFirstPicture() {
  const place = stepPicturePlace(0, 3, 'later')

  expect(place).toBe(1)
}

function movesEarlierFromTheLastPicture() {
  const place = stepPicturePlace(2, 3, 'earlier')

  expect(place).toBe(1)
}

function staysOnTheFirstPicture() {
  const place = stepPicturePlace(0, 3, 'earlier')

  expect(place).toBe(0)
}

function staysOnTheLastPicture() {
  const place = stepPicturePlace(2, 3, 'later')

  expect(place).toBe(2)
}

function staysAtZeroWhenThereAreNoPictures() {
  const place = stepPicturePlace(0, 0, 'later')

  expect(place).toBe(0)
}

function stepsBackFromAPlacePastTheEnd() {
  const place = stepPicturePlace(8, 3, 'earlier')

  expect(place).toBe(1)
}

function describeStepPicturePlace() {
  test('moves later from the first picture', movesLaterFromTheFirstPicture)
  test('moves earlier from the last picture', movesEarlierFromTheLastPicture)
  test('stays on the first picture', staysOnTheFirstPicture)
  test('stays on the last picture', staysOnTheLastPicture)
  test(
    'stays at zero when there are no pictures',
    staysAtZeroWhenThereAreNoPictures,
  )
  test('steps back from a place past the end', stepsBackFromAPlacePastTheEnd)
}

describe('stepPicturePlace', describeStepPicturePlace)

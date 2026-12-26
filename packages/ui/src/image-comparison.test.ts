import { describe, expect, test } from 'vitest'

import {
  dragHandle,
  keepInRange,
  readKeyedPercent,
  readTappedPercent,
} from './image-comparison'

function staysOnThePicture() {
  expect(keepInRange(-20)).toBe(0)
  expect(keepInRange(130)).toBe(100)
}

function followsTheFinger() {
  const percent = dragHandle({
    startPercent: 50,
    movedX: 80,
    width: 400,
    direction: 'ltr',
  })

  expect(percent).toBe(70)
}

function followsTheFingerFromRightToLeft() {
  const percent = dragHandle({
    startPercent: 50,
    movedX: 80,
    width: 400,
    direction: 'rtl',
  })

  expect(percent).toBe(30)
}

function staysInPlaceBeforeThePictureHasAWidth() {
  const percent = dragHandle({
    startPercent: 50,
    movedX: 80,
    width: 0,
    direction: 'ltr',
  })

  expect(percent).toBe(50)
}

function comesToATap() {
  const tap = { tappedX: 100, width: 400 }

  expect(readTappedPercent({ ...tap, direction: 'ltr' })).toBe(25)
  expect(readTappedPercent({ ...tap, direction: 'rtl' })).toBe(75)
}

function describeDragging() {
  test('the handle stays on the picture', staysOnThePicture)
  test('the handle follows the finger', followsTheFinger)
  test(
    'the handle follows the finger from right to left',
    followsTheFingerFromRightToLeft,
  )
  test(
    'the handle stays in place before the picture has a width',
    staysInPlaceBeforeThePictureHasAWidth,
  )
  test('the handle comes to a tap', comesToATap)
}

describe('dragging', describeDragging)

function pressKey(key: string, direction: 'ltr' | 'rtl' = 'ltr') {
  return readKeyedPercent({ key, percent: 98, step: 5, direction })
}

function movesTheWayTheArrowPoints() {
  expect(pressKey('ArrowLeft')).toBe(93)
  expect(pressKey('ArrowRight')).toBe(100)
  expect(pressKey('ArrowRight', 'rtl')).toBe(93)
}

function jumpsToBothEnds() {
  expect(pressKey('Home')).toBe(0)
  expect(pressKey('End')).toBe(100)
}

function leavesOtherKeysToThePage() {
  expect(pressKey('Tab')).toBeNull()
}

describe('keys', function describeKeys() {
  test('an arrow moves the handle the way it points', movesTheWayTheArrowPoints)
  test('Home and End go to both ends', jumpsToBothEnds)
  test('other keys are left to the page', leavesOtherKeysToThePage)
})

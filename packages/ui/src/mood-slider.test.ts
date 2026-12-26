import { describe, expect, test } from 'vitest'

import {
  listRests,
  moveMood,
  readKeyedMood,
  readWordIndex,
  settleMood,
} from './mood-slider'
import { readFaceShape } from './mood-slider-face'

function dragRight(movedRight: number, isRightToLeft: boolean) {
  return moveMood({ startMood: 50, movedRight, travel: 200, isRightToLeft })
}

function pressKey(key: string, isRightToLeft: boolean) {
  return readKeyedMood({ key, mood: 50, step: 1, isRightToLeft })
}

describe('dragging the face', function describeDragging() {
  test('a quarter of the way makes the mood 25 better', function follows() {
    expect(dragRight(50, false)).toBe(75)
  })

  test('in a right-to-left app better is on the left', function mirrors() {
    expect(dragRight(50, true)).toBe(25)
  })

  test('the face never leaves the tray', function staysInside() {
    expect(dragRight(900, false)).toBe(100)
    expect(dragRight(-900, false)).toBe(0)
  })
})

describe('coming to rest', function describeResting() {
  test('the face rests on the nearest step', function settles() {
    expect(settleMood(61, 25)).toBe(50)
    expect(settleMood(64, 25)).toBe(75)
  })

  test('the best is in reach when the steps do not fit', function reaches() {
    expect(settleMood(100, 30)).toBe(100)
    expect(listRests(30)).toEqual([0, 30, 60, 90, 100])
  })

  test('small steps show no dots', function hidesDots() {
    expect(listRests(1)).toEqual([])
    expect(listRests(25)).toEqual([0, 25, 50, 75, 100])
  })
})

describe('the word', function describeWord() {
  test('the first and the last word stand at both ends', function covers() {
    expect(readWordIndex(0, 5)).toBe(0)
    expect(readWordIndex(100, 5)).toBe(4)
  })

  test('each word covers the mood around it', function sharesOut() {
    expect(readWordIndex(62, 5)).toBe(2)
    expect(readWordIndex(63, 5)).toBe(3)
  })
})

describe('the keyboard', function describeKeyboard() {
  test('one press changes the face enough to see it', function strides() {
    expect(pressKey('ArrowRight', false)).toBe(55)
    expect(pressKey('ArrowLeft', false)).toBe(45)
  })

  test('the arrows point the way the face goes', function mirrorsArrows() {
    expect(pressKey('ArrowRight', true)).toBe(45)
    expect(pressKey('ArrowUp', true)).toBe(55)
  })

  test('other keys stay with the page', function ignoresOthers() {
    expect(pressKey('Tab', false)).toBeNull()
  })
})

describe('the face', function describeFace() {
  test('frowns when it was awful, smiles when it was great', function feels() {
    expect(readFaceShape(0).mouthBend).toBeLessThan(0)
    expect(readFaceShape(1).mouthBend).toBeGreaterThan(0)
  })

  test('opens its smile only on the good side', function opensLate() {
    expect(readFaceShape(0.4).mouthOpening).toBe(0)
    expect(readFaceShape(0.8).mouthOpening).toBeGreaterThan(0)
  })

  test('never jumps where its two halves meet', function runsOn() {
    const before = readFaceShape(0.4999)
    const after = readFaceShape(0.5)

    expect(after.mouthHeight).toBeCloseTo(before.mouthHeight, 1)
    expect(after.eyeRise).toBeCloseTo(before.eyeRise, 1)
    expect(after.browHeight).toBeCloseTo(before.browHeight, 1)
  })
})

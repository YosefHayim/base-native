import { describe, expect, test } from 'vitest'

import {
  pickScrollCount,
  readLastIndex,
  readSlideAt,
  readSlideOffset,
  readSnapInterval,
  readStepLength,
  readStepsToEnd,
} from './places'

const fourSlides = { stepLength: 300, stepsToEnd: 3 }
// Five slides of 300, with 1.2 in view: the last one stops at 3.8 steps.
const peekingSlides = { stepLength: 300, stepsToEnd: readStepsToEnd(5, 1.2) }

const directions = [
  { name: 'left to right', isRightToLeft: false, isBrowser: true },
  {
    name: 'right to left in a browser',
    isRightToLeft: true,
    isBrowser: true,
  },
  { name: 'right to left on a phone', isRightToLeft: true, isBrowser: false },
]

function describePeekingSlides() {
  test.each(directions)(
    '$name, the last slide is the open one at the end',
    function opensTheLast({ isRightToLeft, isBrowser }) {
      const scrollCount = pickScrollCount(isRightToLeft, isBrowser)
      const track = { ...peekingSlides, scrollCount }

      const foundSlides = [0, 1, 2, 3, 4].map(function openAndLook(slideIndex) {
        return readSlideAt(readSlideOffset(slideIndex, track), track)
      })

      expect(foundSlides).toEqual([0, 1, 2, 3, 4])
    },
  )

  test('the last slide can be reached when half a slide peeks in', function reachesTheLast() {
    expect(readLastIndex(5, 2.5)).toBe(3)
    expect(readLastIndex(5, 1.2)).toBe(4)
  })

  test('nothing is scrolled past the last slide', function stopsAtTheEnd() {
    const track = {
      ...peekingSlides,
      scrollCount: pickScrollCount(false, true),
    }

    expect(readSlideOffset(4, track)).toBeCloseTo(1140, 5)
  })
}

function describeCarousel() {
  test.each(directions)(
    '$name, a slide is found where it was opened',
    function comesBack({ isRightToLeft, isBrowser }) {
      const scrollCount = pickScrollCount(isRightToLeft, isBrowser)
      const track = { ...fourSlides, scrollCount }

      const foundSlides = [0, 1, 2, 3].map(function openAndLook(slideIndex) {
        return readSlideAt(readSlideOffset(slideIndex, track), track)
      })

      expect(foundSlides).toEqual([0, 1, 2, 3])
    },
  )

  // Android cuts the step to whole pixels: (step * pixelsPerPoint).toInt()
  test.each([
    { name: 'one slide', pageLength: 384, visibleCount: 1 },
    { name: 'two slides', pageLength: 411.42, visibleCount: 2 },
    { name: 'three slides', pageLength: 360, visibleCount: 3 },
  ])(
    'with $name in view, the twentieth slide on Android rests where it is drawn',
    function restsInPlace({ pageLength, visibleCount }) {
      const pixelsPerPoint = 2.8125
      const stepLength = readStepLength(
        { pageLength, visibleCount, slideGap: 16 },
        pixelsPerPoint,
      )
      const snapInterval = readSnapInterval(stepLength) ?? 0
      const snapPixels = Math.fround(Math.fround(snapInterval) * pixelsPerPoint)

      const restsAt = Math.trunc(snapPixels) * 20
      const isDrawnAt = stepLength * 20 * pixelsPerPoint

      expect(restsAt).toBeCloseTo(isDrawnAt, 3)
    },
  )

  test('a slide and its gap fill the place to within half a pixel', function fills() {
    const stepLength = readStepLength(
      { pageLength: 302.4, visibleCount: 1, slideGap: 16 },
      3,
    )

    expect(Math.abs(stepLength - 16 - 302.4)).toBeLessThanOrEqual(0.5 / 3)
  })

  test('right to left, a browser counts below zero', function countsBelow() {
    const scrollCount = pickScrollCount(true, true)

    expect(readSlideOffset(2, { ...fourSlides, scrollCount })).toBe(-600)
  })

  test('right to left, the first slide of a phone is at the far end', function countsDown() {
    const scrollCount = pickScrollCount(true, false)

    expect(readSlideOffset(0, { ...fourSlides, scrollCount })).toBe(900)
  })

  test('a slide that is pulled past the edge stays the open one', function staysOpen() {
    const track = { ...fourSlides, scrollCount: pickScrollCount(false, false) }

    expect(readSlideAt(-200, track)).toBe(0)
    expect(readSlideAt(1100, track)).toBe(3)
  })

  test('two slides in view stop before the last one', function stopsEarlier() {
    expect(readLastIndex(4, 2)).toBe(2)
    expect(readLastIndex(1, 2)).toBe(0)
  })
}

describe('the slides of a carousel', describeCarousel)
describe('a carousel where the next slide peeks in', describePeekingSlides)

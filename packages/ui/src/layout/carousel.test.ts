import { describe, expect, test } from 'vitest'

import {
  pickScrollCount,
  readLastIndex,
  readSlideAt,
  readSlideOffset,
} from './carousel-places'

const fourSlides = { stepLength: 300, lastIndex: 3 }

function describeCarousel() {
  test.each([
    { name: 'left to right', isRightToLeft: false, isBrowser: true },
    {
      name: 'right to left in a browser',
      isRightToLeft: true,
      isBrowser: true,
    },
    { name: 'right to left on a phone', isRightToLeft: true, isBrowser: false },
  ])(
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

import { createElement } from 'react'
import { describe, expect, test } from 'vitest'

import { areOnlyWords, isContentCut, readShortHeight } from './show-more'

function showsTheChosenNumberOfLines() {
  const shortHeight = readShortHeight({
    lines: 3,
    lineHeight: 24,
    height: undefined,
  })

  expect(shortHeight).toBe(72)
}

function prefersTheChosenHeight() {
  const shortHeight = readShortHeight({
    lines: 3,
    lineHeight: 24,
    height: 200,
  })

  expect(shortHeight).toBe(200)
}

function cutsLongerContent() {
  expect(isContentCut({ fullHeight: 96, shortHeight: 72 })).toBe(true)
}

function leavesContentThatFits() {
  expect(isContentCut({ fullHeight: 72, shortHeight: 72 })).toBe(false)
  expect(isContentCut({ fullHeight: 40, shortHeight: 72 })).toBe(false)
}

function ignoresPartsOfAPixel() {
  expect(isContentCut({ fullHeight: 72.4, shortHeight: 72 })).toBe(false)
}

function writesWordsAndNumbersAsText() {
  expect(areOnlyWords('Hello')).toBe(true)
  expect(areOnlyWords(['Hello ', 'Ada', ', you are number ', 3])).toBe(true)
  expect(areOnlyWords(['Hello ', null, false])).toBe(true)
}

function leavesOtherContentAsItIs() {
  const picture = createElement('picture')

  expect(areOnlyWords(picture)).toBe(false)
  expect(areOnlyWords(['Hello ', picture])).toBe(false)
  expect(areOnlyWords(null)).toBe(false)
}

describe('show more', function describeShowMore() {
  test('writes words and numbers as one text', writesWordsAndNumbersAsText)
  test('leaves other content as it is', leavesOtherContentAsItIs)
  test('shows the chosen number of lines', showsTheChosenNumberOfLines)
  test('a chosen height wins over the lines', prefersTheChosenHeight)
  test('has more to show when the content is longer', cutsLongerContent)
  test('has nothing to show when everything fits', leavesContentThatFits)
  test(
    'offers no button for less than a pixel of content',
    ignoresPartsOfAPixel,
  )
})

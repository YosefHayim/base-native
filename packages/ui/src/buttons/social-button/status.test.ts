import { describe, expect, test } from 'vitest'

import { readContrast } from '../design/brand-colors'
import { listSocialPlatforms } from './social-button'
import { pickPlatformEffect } from './social-button-loading'
import { placeOnOutline, wrapShare } from './social-button-path'
import { planDaySquares, WORK_GREEN } from './social-button-squares'
import { canPressAgain, pickShownStatus } from './social-button-status'

describe('what the button shows', function describeShownStatus() {
  test('a fast answer never shows the waiting', function staysIdleAtFirst() {
    expect(pickShownStatus({ status: 'loading', statusWithTimeUp: null })).toBe(
      'idle',
    )
    expect(
      pickShownStatus({ status: 'loading', statusWithTimeUp: 'loading' }),
    ).toBe('loading')
  })

  test('a failure leaves by itself', function failureLeaves() {
    expect(pickShownStatus({ status: 'failed', statusWithTimeUp: null })).toBe(
      'failed',
    )
    expect(
      pickShownStatus({ status: 'failed', statusWithTimeUp: 'failed' }),
    ).toBe('idle')
  })

  test('the check stays until the app moves on', function checkStays() {
    expect(pickShownStatus({ status: 'done', statusWithTimeUp: 'done' })).toBe(
      'done',
    )
  })
})

test('a sign-in can be started again only after it failed', function pressesOnce() {
  expect(canPressAgain('loading')).toBe(false)
  expect(canPressAgain('done')).toBe(false)
  expect(canPressAgain('failed')).toBe(true)
  expect(canPressAgain('idle')).toBe(true)
})

test('a platform without its own effect gets the quiet one', function picksQuiet() {
  const quietPlatforms = listSocialPlatforms().filter(
    function isQuiet(platform) {
      return pickPlatformEffect(platform) == 'quiet'
    },
  )

  expect(pickPlatformEffect('google')).toBe('edge')
  expect(pickPlatformEffect('apple')).toBe('glass')
  expect(pickPlatformEffect('github')).toBe('squares')
  expect(quietPlatforms).toHaveLength(12)
})

test('the light walks clockwise around the border and has no seam', function walksAround() {
  const button = { width: 300, height: 100 }

  expect(placeOnOutline({ share: 0, ...button })).toEqual({
    across: 0,
    down: 0,
  })
  expect(placeOnOutline({ share: 0.375, ...button })).toEqual({
    across: 300,
    down: 0,
  })
  expect(placeOnOutline({ share: 0.5, ...button })).toEqual({
    across: 300,
    down: 100,
  })
  expect(placeOnOutline({ share: 1, ...button })).toEqual({
    across: 0,
    down: 0,
  })
  expect(wrapShare(-0.75)).toBe(0.25)
})

describe('the squares behind the words', function describeSquares() {
  test('no square is cut off by the edge of the button', function fitsInside() {
    const squares = planDaySquares({
      width: 311,
      height: 40,
      contentWidth: 180,
    })

    const cutSquares = squares.filter(function isCut({ across, down }) {
      return across < 0 || down < 0 || across + 6.5 > 311 || down + 6.5 > 40
    })

    expect(squares.length).toBeGreaterThan(100)
    expect(cutSquares).toEqual([])
  })

  test('the logo and the words stand on a calm plate', function staysCalm() {
    const squares = planDaySquares({
      width: 311,
      height: 40,
      contentWidth: 180,
    })

    const squaresBehindWords = squares.filter(function isBehind(square) {
      const isBesideLogo = square.across > 66 && square.across + 6.5 < 245
      const isOnTheLine = square.down > 10 && square.down + 6.5 < 30

      return isBesideLogo && isOnTheLine && square.visibility > 0
    })

    const clearSquares = squares.filter(function isClear(square) {
      return square.visibility == 1
    })

    expect(squaresBehindWords).toEqual([])
    expect(clearSquares.length).toBeGreaterThan(20)
  })

  test.each([
    { side: 'left', contentMiddle: 90 },
    { side: 'right', contentMiddle: 310 - 90 },
  ])(
    'words that begin on the $side stay free of squares',
    function staysFree({ contentMiddle }) {
      const squares = planDaySquares({
        width: 310,
        height: 40,
        contentWidth: 180,
        contentMiddle,
      })

      const squaresBehindWords = squares.filter(function isBehind(square) {
        const middle = square.across + 3.25
        const isBesideLogo = Math.abs(middle - contentMiddle) < 90
        const isOnTheLine = square.down > 10 && square.down + 6.5 < 30

        return isBesideLogo && isOnTheLine && square.visibility > 0
      })

      expect(squaresBehindWords).toEqual([])
    },
  )

  test('white and black words are both readable on the green', function staysReadable() {
    expect(readContrast('#ffffff', WORK_GREEN)).toBeGreaterThan(4.5)
    expect(readContrast('#000000', WORK_GREEN)).toBeGreaterThan(4.5)
  })
})

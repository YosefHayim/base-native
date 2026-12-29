import { describe, expect, test } from 'vitest'

import {
  fitFadeSize,
  pickFadedEdges,
  readFadeStrength,
  readHiddenLengths,
  readScrollRoom,
  writeFadeMask,
} from './scroll-fade-rules'

const longList = { contentLength: 1000, windowLength: 300 }

function hidesNothingWhenAllFits() {
  expect(readScrollRoom({ contentLength: 300, windowLength: 300 })).toBe(0)
  expect(readScrollRoom({ contentLength: 300.6, windowLength: 300 })).toBe(0)
  expect(readScrollRoom({ contentLength: 200, windowLength: 0 })).toBe(0)
}

function hidesOnlyWhereThereIsMore() {
  const atTheTop = readHiddenLengths({
    ...longList,
    scrolled: 0,
    countsBackwards: false,
  })
  const atTheEnd = readHiddenLengths({
    ...longList,
    scrolled: 700,
    countsBackwards: false,
  })

  expect(atTheTop).toEqual({ first: 0, last: 700 })
  expect(atTheEnd).toEqual({ first: 700, last: 0 })
}

function staysCalmWhenPulledPastAnEnd() {
  const pulledDown = readHiddenLengths({
    ...longList,
    scrolled: -80,
    countsBackwards: false,
  })
  const pulledUp = readHiddenLengths({
    ...longList,
    scrolled: 780,
    countsBackwards: false,
  })

  expect(pulledDown).toEqual({ first: 0, last: 700 })
  expect(pulledUp).toEqual({ first: 700, last: 0 })
}

function readsARowThatRunsRightToLeft() {
  const atItsStart = readHiddenLengths({
    ...longList,
    scrolled: 0,
    countsBackwards: true,
  })
  const inTheMiddle = readHiddenLengths({
    ...longList,
    scrolled: -200,
    countsBackwards: true,
  })

  expect(atItsStart).toEqual({ first: 700, last: 0 })
  expect(inTheMiddle).toEqual({ first: 500, last: 200 })
}

function growsWithWhatIsHidden() {
  expect(readFadeStrength(0, 40)).toBe(0)
  expect(readFadeStrength(10, 40)).toBe(0.25)
  expect(readFadeStrength(400, 40)).toBe(1)
  expect(readFadeStrength(400, 0)).toBe(0)
}

function leavesTheMiddleOfASmallWindowClear() {
  expect(fitFadeSize(40, 90)).toBe(30)
  expect(fitFadeSize(40, 600)).toBe(40)
  expect(fitFadeSize(40, 0)).toBe(40)
}

function clearsOnlyTheFadedEdge() {
  const allThere = { first: 0, last: 0 }
  const moreBelow = { first: 0, last: 1 }
  const column = { orientation: 'vertical', fadeSize: 40 } as const

  expect(writeFadeMask({ ...column, strength: allThere })).toBe('none')

  const mask = writeFadeMask({ ...column, strength: moreBelow })

  expect(mask.startsWith('linear-gradient(180deg,')).toBe(true)
  expect(mask).toContain('rgba(0, 0, 0, 1) 0px')
  expect(mask.endsWith('rgba(0, 0, 0, 0) calc(100% - 0px))')).toBe(true)
}

function turnsARowWithItsLanguage() {
  const row = { orientation: 'horizontal', isRightToLeft: true } as const
  const column = { orientation: 'vertical', isRightToLeft: true } as const

  expect(pickFadedEdges('start', row)).toEqual({ first: false, last: true })
  expect(pickFadedEdges('start', column)).toEqual({ first: true, last: false })
  expect(pickFadedEdges('both', row)).toEqual({ first: true, last: true })
}

describe('scroll fade', function describeScrollFade() {
  test('content that fits has no fade', hidesNothingWhenAllFits)
  test('an edge fades only where there is more', hidesOnlyWhereThereIsMore)
  test('a pull past an end changes nothing', staysCalmWhenPulledPastAnEnd)
  test('a browser counts a right-to-left row', readsARowThatRunsRightToLeft)
  test('the fade grows with what is hidden', growsWithWhatIsHidden)
  test('two fades never meet', leavesTheMiddleOfASmallWindowClear)
  test('a browser clears only the edge with more', clearsOnlyTheFadedEdge)
  test('the start of a row follows the language', turnsARowWithItsLanguage)
})

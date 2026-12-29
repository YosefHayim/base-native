import { describe, expect, test } from 'vitest'

import {
  findSectionAt,
  isWorthAWayBack,
  measureSections,
  placePieces,
  readScrollShare,
} from './scroll-progress-rules'

const flour = { id: 'flour', title: 'Flour', top: 100, height: 300 }
const dough = { id: 'dough', title: 'Dough', top: 400, height: 1200 }
const baking = { id: 'baking', title: 'Baking', top: 1600, height: 400 }

// 500 points of comments follow after the last section.
const recipe = {
  contentLength: 2500,
  windowLength: 500,
  sections: [dough, baking, flour],
}

function isReadWhenTheLastWordIsInSight() {
  expect(readScrollShare({ ...recipe, scrolled: 0 })).toBe(0)
  expect(readScrollShare({ ...recipe, scrolled: 750 })).toBe(0.5)
  expect(readScrollShare({ ...recipe, scrolled: 1500 })).toBe(1)
  expect(readScrollShare({ ...recipe, scrolled: 2000 })).toBe(1)
}

function readsAPageWithoutSections() {
  const page = { contentLength: 1500, windowLength: 500, sections: [] }

  expect(readScrollShare({ ...page, scrolled: 250 })).toBe(0.25)
  expect(readScrollShare({ ...page, scrolled: -60 })).toBe(0)
}

function isReadAtOnceWhenItAllFits() {
  const note = { contentLength: 300, windowLength: 500, sections: [] }

  expect(readScrollShare({ ...note, scrolled: 0 })).toBe(1)
  expect(readScrollShare({ ...note, windowLength: 0, scrolled: 0 })).toBe(0)
}

function givesLongSectionsALongPart() {
  expect(measureSections(recipe)).toEqual([
    { id: 'flour', title: 'Flour', from: 0, to: 0.2 },
    { id: 'dough', title: 'Dough', from: 0.2, to: 0.8 },
    { id: 'baking', title: 'Baking', from: 0.8, to: 1 },
  ])
}

function knowsWhereSomeoneReads() {
  const sections = measureSections(recipe)

  expect(findSectionAt(sections, 0)).toBe('flour')
  expect(findSectionAt(sections, 0.2)).toBe('dough')
  expect(findSectionAt(sections, 1)).toBe('baking')
  expect(findSectionAt([], 0.5)).toBeNull()
}

function offersTheWayBackAfterAFarJump() {
  const jump = { scrolled: 900, windowLength: 500 }

  expect(isWorthAWayBack({ ...jump, jumpedTo: 0 })).toBe(true)
  expect(isWorthAWayBack({ ...jump, jumpedTo: 1000 })).toBe(false)
}

function fillsTheWholeLine() {
  const sections = measureSections(recipe)
  const pieces = placePieces(sections, 206, 3)

  expect(pieces).toEqual([
    { start: 0, length: 40 },
    { start: 43, length: 120.00000000000001 },
    { start: 166, length: 39.99999999999999 },
  ])
}

describe('scroll progress', function describeScrollProgress() {
  test(
    'the text is read when its last word is in sight, comments or not',
    isReadWhenTheLastWordIsInSight,
  )
  test('a page without sections counts to its end', readsAPageWithoutSections)
  test('a text that fits is read at once', isReadAtOnceWhenItAllFits)
  test('a section gets as much line as it has text', givesLongSectionsALongPart)
  test('the current section is the one that is read', knowsWhereSomeoneReads)
  test('only a far jump has a way back', offersTheWayBackAfterAFarJump)
  test('the pieces and their gaps fill the line', fillsTheWholeLine)
})

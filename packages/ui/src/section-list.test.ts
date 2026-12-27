import { describe, expect, test } from 'vitest'

import {
  describeSectionPlaces,
  findSectionAt,
  keepSectionsWithRows,
  listStickyChildren,
  readHeaderPush,
  readSectionLetter,
} from './section-list-places'

const sections = [
  { id: 'a', title: 'A', rows: [{ id: '1', title: 'Amara' }] },
  {
    id: 'b',
    title: 'B',
    rows: [
      { id: '2', title: 'Bea' },
      { id: '3', title: 'Bruno' },
    ],
  },
]
const sizes = { rowHeight: 50, headerHeight: 30 }

describe('places in a section list', function describePlaces() {
  test('each section begins after all rows and headers before it', function addsUp() {
    const places = describeSectionPlaces(sections, sizes)

    expect(places.sectionTops).toEqual([0, 80])
    expect(places.headerIndices).toEqual([0, 2])
    expect(places.entryPlaces.at(-1)).toEqual({ length: 50, offset: 160 })
  })

  test('on a phone the headers stick, not the rows after them', function countsAbove() {
    const { headerIndices } = describeSectionPlaces(sections, sizes)

    expect(listStickyChildren(headerIndices)).toEqual([1, 3])
  })

  test('the last row of a section has no line under it', function marksLast() {
    const { entries } = describeSectionPlaces(sections, sizes)
    const rowsWithoutLine = entries.filter(function isLast(entry) {
      return entry.kind == 'row' && entry.isLastOfSection
    })

    expect(rowsWithoutLine.length).toBe(2)
  })

  test('a section without rows is left out', function dropsEmpty() {
    const emptySection = { id: 'c', title: 'C', rows: [] }

    expect(keepSectionsWithRows([...sections, emptySection])).toEqual(sections)
  })

  test('the header of the section at the top is the one that stands', function findsSection() {
    expect(findSectionAt([0, 80], 79)).toBe(0)
    expect(findSectionAt([0, 80], 80)).toBe(1)
  })

  test('nothing stands while the content above the first section is shown', function findsNone() {
    expect(findSectionAt([0, 80], -5)).toBeNull()
  })

  test('the next header pushes the standing one away', function pushes() {
    const moment = { sectionTops: [0, 80], sectionIndex: 0, headerHeight: 30 }

    expect(readHeaderPush({ ...moment, scrolledDown: 40 })).toBe(0)
    expect(readHeaderPush({ ...moment, scrolledDown: 60 })).toBe(-10)
  })

  test('the last header is never pushed', function keepsLast() {
    const moment = { sectionTops: [0, 80], sectionIndex: 1, headerHeight: 30 }

    expect(readHeaderPush({ ...moment, scrolledDown: 900 })).toBe(0)
  })

  test('a section answers to its first letter, or to its own', function readsLetter() {
    expect(readSectionLetter({ id: 'z', title: 'zürich', rows: [] })).toBe('Z')
    expect(
      readSectionLetter({ id: 'o', title: 'Others', letter: '#', rows: [] }),
    ).toBe('#')
  })
})

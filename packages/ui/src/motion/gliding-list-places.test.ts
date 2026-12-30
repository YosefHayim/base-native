import { describe, expect, test } from 'vitest'

import {
  keepLeavingRows,
  type RowPlace,
  readStartingShift,
} from './gliding-list-places'

const FIRST_PLACE: RowPlace = {
  left: 0,
  top: 0,
  width: 100,
  height: 40,
  start: 0,
}
const LOWER_PLACE: RowPlace = { ...FIRST_PLACE, top: 80 }

function createRow(key: string) {
  return { key, content: key, isLeaving: false }
}

function listRows(rows: readonly { key: string; isLeaving: boolean }[]) {
  return rows.map(function describeRow(row) {
    if (row.isLeaving) {
      return `${row.key} leaving`
    }

    return row.key
  })
}

describe('a row that is removed', function describeRemoval() {
  test('stays at its old place while it leaves', function staysInPlace() {
    const keptRows = [createRow('milk'), createRow('eggs'), createRow('bread')]
    const rows = keepLeavingRows(keptRows, [
      createRow('milk'),
      createRow('bread'),
    ])

    expect(listRows(rows)).toEqual(['milk', 'eggs leaving', 'bread'])
  })

  test('comes back when the removal is undone', function comesBack() {
    const leavingRows = keepLeavingRows([createRow('milk')], [])
    const rows = keepLeavingRows(leavingRows, [createRow('milk')])

    expect(listRows(rows)).toEqual(['milk'])
  })

  test('leaves together with every other removed row', function leaveTogether() {
    const keptRows = [createRow('milk'), createRow('eggs'), createRow('bread')]
    const rows = keepLeavingRows(keptRows, [])

    expect(listRows(rows)).toEqual([
      'milk leaving',
      'eggs leaving',
      'bread leaving',
    ])
  })
})

describe('a row that moves', function describeMoving() {
  test('starts from where it stood', function startsFromOldPlace() {
    const shift = readStartingShift({
      oldPlace: LOWER_PLACE,
      newPlace: FIRST_PLACE,
      runningGlide: null,
      now: 0,
    })

    expect(shift).toEqual({ across: 0, down: 80 })
  })

  test('goes on from where it is seen when it moves again', function goesOn() {
    const shift = readStartingShift({
      oldPlace: FIRST_PLACE,
      newPlace: LOWER_PLACE,
      runningGlide: {
        fromAcross: 0,
        fromDown: 80,
        startedAt: 1000,
        duration: 200,
      },
      now: 1100,
    })

    // Half of the time has passed, so an eighth of the first way is still ahead.
    expect(shift).toEqual({ across: 0, down: -70 })
  })
})

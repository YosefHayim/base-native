import { describe, expect, it } from 'vitest'

import {
  canTakeDose,
  listPackRows,
  putDoseBack,
  readDoseLook,
  walkPack,
} from './pill-pack-rules'

const missedDose = { id: 'sat', label: 'Sat', state: 'missed' } as const

const fromTuesday = {
  index: 1,
  count: 10,
  columns: 7,
  isRightToLeft: false,
}

describe('pill pack', function describePillPack() {
  it('shows a missed dose as taken once its id is among the taken ones', function checkTaken() {
    expect(readDoseLook(missedDose, ['sat'])).toBe('taken')
  })

  it('shows a dose that was put back as missed again', function checkPutBack() {
    const takenIds = putDoseBack(['fri', 'sat'], 'sat')

    expect(takenIds).toEqual(['fri'])
    expect(readDoseLook(missedDose, takenIds)).toBe('missed')
  })

  it('keeps a dose that is not due yet closed, unless the app opens it', function checkWaiting() {
    const waiting = { look: 'waiting', disabled: false } as const

    expect(canTakeDose({ ...waiting, lockWaiting: true })).toBe(false)
    expect(canTakeDose({ ...waiting, lockWaiting: false })).toBe(true)
  })

  it('never takes the same dose twice, and nothing from a pack that is only shown', function checkLocked() {
    const open = { lockWaiting: false, disabled: false }

    expect(canTakeDose({ ...open, look: 'taken' })).toBe(false)
    expect(canTakeDose({ ...open, look: 'due', disabled: true })).toBe(false)
    expect(canTakeDose({ ...open, look: 'due' })).toBe(true)
  })

  it('starts a new row after the last column and keeps the rest in a short one', function checkRows() {
    const doses = ['a', 'b', 'c', 'd', 'e'].map(function createDose(id) {
      return { id, label: id }
    })
    const rowLengths = listPackRows(doses, 2).map(function countRow(row) {
      return row.length
    })

    expect(rowLengths).toEqual([2, 2, 1])
    expect(listPackRows([], 7)).toEqual([])
  })

  it('walks a day sideways and a week down', function checkWalk() {
    expect(walkPack({ ...fromTuesday, key: 'ArrowRight' })).toBe(2)
    expect(walkPack({ ...fromTuesday, key: 'ArrowDown' })).toBe(8)
    expect(walkPack({ ...fromTuesday, key: 'End' })).toBe(9)
    expect(walkPack({ ...fromTuesday, key: 'Tab' })).toBeUndefined()
  })

  it('stays where it is at the edge of the pack', function checkEdge() {
    expect(walkPack({ ...fromTuesday, key: 'ArrowUp' })).toBe(1)
    expect(walkPack({ ...fromTuesday, index: 4, key: 'ArrowDown' })).toBe(4)
  })

  it('walks the other way in a language that reads from the right', function checkRightToLeft() {
    const mirrored = { ...fromTuesday, isRightToLeft: true }

    expect(walkPack({ ...mirrored, key: 'ArrowRight' })).toBe(0)
    expect(walkPack({ ...mirrored, key: 'ArrowLeft' })).toBe(2)
  })
})

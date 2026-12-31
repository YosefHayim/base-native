import { describe, expect, test } from 'vitest'
import { design } from '../../design/design/design'
import { createStyles, pickRowLooks } from './table'

function fillsASelectedFooterRow() {
  const selectedFooterRow = {
    look: 'default',
    isFooter: true,
    isSelected: true,
    place: undefined,
    isLast: false,
  } as const

  const rowLooks = pickRowLooks(selectedFooterRow, createStyles(design))

  expect(rowLooks).toContainEqual({ backgroundColor: design.secondary })
}

const thirdRow = {
  look: 'default',
  isFooter: false,
  isSelected: false,
  place: 2,
  isLast: false,
} as const

function drawsNoLineUnderTheLastRow() {
  const styles = createStyles(design)
  const middleRow = { ...thirdRow, look: 'divided' } as const
  const lastRow = { ...middleRow, isLast: true }

  expect(pickRowLooks(middleRow, styles)).toEqual([styles.dividedRow])
  expect(pickRowLooks(lastRow, styles)).toEqual([])
}

function stripesEverySecondRow() {
  const styles = createStyles(design)
  const plainRow = { ...thirdRow, look: 'striped' } as const
  const stripedRow = { ...plainRow, place: 3 }

  expect(pickRowLooks(plainRow, styles)).toEqual([])
  expect(pickRowLooks(stripedRow, styles)).toEqual([styles.stripe])
}

function neverStripesATotal() {
  const styles = createStyles(design)
  const total = {
    ...thirdRow,
    look: 'striped',
    isFooter: true,
    place: 1,
  } as const

  expect(pickRowLooks(total, styles)).toEqual([])
}

describe('table rows', function tableRows() {
  test('a selected row in the footer is filled', fillsASelectedFooterRow)
  test(
    'divided rows have a line between them, and none under the last one',
    drawsNoLineUnderTheLastRow,
  )
  test('striped rows are filled one by one', stripesEverySecondRow)
  test('a total has no stripe', neverStripesATotal)
})

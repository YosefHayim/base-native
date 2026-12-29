import { describe, expect, test } from 'vitest'
import { design } from '../design/design'
import { describeLooks, pickRowLooks } from './table'

function fillsASelectedFooterRow() {
  const selectedFooterRow = {
    look: 'default',
    isFooter: true,
    isSelected: true,
    place: undefined,
    isLast: false,
  } as const

  const rowLooks = pickRowLooks(selectedFooterRow, describeLooks(design))

  expect(rowLooks).toContainEqual({ backgroundColor: design.secondary })
}

describe('table rows', function tableRows() {
  test('a selected row in the footer is filled', fillsASelectedFooterRow)
})

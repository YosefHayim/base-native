import { describe, expect, test } from 'vitest'

import { describeLooks, pickRowLooks } from './table'
import { theme } from './theme'

function fillsASelectedFooterRow() {
  const selectedFooterRow = {
    look: 'default',
    isFooter: true,
    isSelected: true,
    place: undefined,
    isLast: false,
  } as const

  const rowLooks = pickRowLooks(selectedFooterRow, describeLooks(theme))

  expect(rowLooks).toContainEqual({ backgroundColor: theme.secondary })
}

describe('table rows', function tableRows() {
  test('a selected row in the footer is filled', fillsASelectedFooterRow)
})

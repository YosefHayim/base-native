import { describe, expect, test } from 'vitest'

import { pickRowLooks } from './table'
import { theme } from './theme'

function fillsASelectedFooterRow() {
  const rowLooks = pickRowLooks({
    look: 'plain',
    isFooter: true,
    isSelected: true,
    place: undefined,
    isLast: false,
  })

  expect(rowLooks).toContainEqual({ backgroundColor: theme.secondary })
}

describe('table rows', function tableRows() {
  test('a selected row in the footer is filled', fillsASelectedFooterRow)
})

import { describe, expect, it } from 'vitest'

import { englishWords } from './selection-bar'
import { listShownActions } from './selection-bar-actions'

describe('selection bar', function describeSelectionBar() {
  it('shows only the first four actions', function firstFour() {
    const shownActions = listShownActions(['a', 'b', 'c', 'd', 'e'])

    expect(shownActions).toEqual(['a', 'b', 'c', 'd'])
  })

  it('shows no actions when the list is missing', function noList() {
    expect(listShownActions(undefined)).toEqual([])
  })

  it('says how many are selected', function saysCount() {
    expect(englishWords.selected(3)).toBe('3 selected')
  })
})

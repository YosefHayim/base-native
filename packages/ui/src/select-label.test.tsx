import { describe, expect, test } from 'vitest'

import { findItemLabel, SelectContent, SelectGroup, SelectItem } from './select'

const TRAVEL_LABEL = 'Travel'

function namesTheValueSetFromTheStart() {
  const list = (
    <SelectContent>
      <SelectGroup>
        <SelectItem value="travel">{TRAVEL_LABEL}</SelectItem>
      </SelectGroup>
    </SelectContent>
  )

  const shownLabel = findItemLabel(list, 'travel')

  expect(shownLabel).toBe(TRAVEL_LABEL)
}

function describeClosedSelect() {
  test(
    'shows the label of a preset value before the list opens',
    namesTheValueSetFromTheStart,
  )
}

describe('closed Select', describeClosedSelect)

import { describe, expect, test } from 'vitest'

import {
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  findPresetLabel,
} from './combobox'

const MAYA_LABEL = 'Maya Cohen'

function namesTheValueSetFromTheStart() {
  const list = (
    <ComboboxContent>
      <ComboboxList>
        <ComboboxItem value="maya">{MAYA_LABEL}</ComboboxItem>
      </ComboboxList>
    </ComboboxContent>
  )

  const shownLabel = findPresetLabel(list, 'maya')

  expect(shownLabel).toBe(MAYA_LABEL)
}

function describeClosedCombobox() {
  test(
    'shows the label of a preset value before the list opens',
    namesTheValueSetFromTheStart,
  )
}

describe('closed Combobox', describeClosedCombobox)

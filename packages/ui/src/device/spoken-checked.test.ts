import { expect, test } from 'vitest'

import { pickSpokenChecked } from './spoken-checked'

test('a screen reader says that a box is checked in part', function saysInPart() {
  expect(pickSpokenChecked('indeterminate')).toBe('mixed')
  expect(pickSpokenChecked(true)).toBe(true)
  expect(pickSpokenChecked(false)).toBe(false)
})

import { describe, expect, test } from 'vitest'

import { groupApiRows } from './api-parts'

function keepsPlainPropsUnderTheControl() {
  const parts = groupApiRows('Button', [
    { name: 'label', kind: 'string', isRequired: true, notes: '' },
  ])

  expect(parts).toEqual([
    {
      partName: 'Button',
      rows: [{ name: 'label', kind: 'string', isRequired: true, notes: '' }],
    },
  ])
}

function separatesThePropsOfEachPart() {
  const day = { kind: 'Date', isRequired: true, notes: 'The day.' }
  const mode = { kind: 'single', isRequired: false, notes: 'One day.' }
  const onPress = { kind: '() => void', isRequired: false, notes: '' }

  const parts = groupApiRows('Calendar', [
    { name: 'CalendarDayButton day', ...day },
    { name: 'Calendar mode', ...mode },
    { name: 'CalendarDayButton onPress', ...onPress },
  ])

  expect(parts).toEqual([
    { partName: 'Calendar', rows: [{ name: 'mode', ...mode }] },
    {
      partName: 'CalendarDayButton',
      rows: [
        { name: 'day', ...day },
        { name: 'onPress', ...onPress },
      ],
    },
  ])
}

function putsTheControlBeforeItsHelpers() {
  const settings = { kind: 'string', isRequired: false, notes: '' }

  const parts = groupApiRows('Button group', [
    { name: 'ButtonGroupText children', ...settings },
    { name: 'ButtonGroup orientation', ...settings },
  ])

  expect(parts[0]?.partName).toBe('ButtonGroup')
}

describe('groupApiRows', function describeGroupApiRows() {
  test('keeps plain props under the control', keepsPlainPropsUnderTheControl)
  test('separates the props of each part', separatesThePropsOfEachPart)
  test('puts the control before its helpers', putsTheControlBeforeItsHelpers)
})

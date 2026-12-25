import { describe, expect, test } from 'vitest'

import { groupApiRows } from './api-parts'

function keepsPlainPropsUnderTheControl() {
  const parts = groupApiRows('Button', [
    { name: 'label', kind: 'string', notes: 'Required.' },
  ])

  expect(parts).toEqual([
    {
      partName: 'Button',
      rows: [{ name: 'label', kind: 'string', notes: 'Required.' }],
    },
  ])
}

function separatesThePropsOfEachPart() {
  const parts = groupApiRows('Calendar', [
    { name: 'CalendarDayButton day', kind: 'Date', notes: 'Required.' },
    { name: 'Calendar mode', kind: 'single', notes: 'Optional.' },
    { name: 'CalendarDayButton onPress', kind: '() => void', notes: '' },
  ])

  expect(parts).toEqual([
    {
      partName: 'Calendar',
      rows: [{ name: 'mode', kind: 'single', notes: 'Optional.' }],
    },
    {
      partName: 'CalendarDayButton',
      rows: [
        { name: 'day', kind: 'Date', notes: 'Required.' },
        { name: 'onPress', kind: '() => void', notes: '' },
      ],
    },
  ])
}

function putsTheControlBeforeItsHelpers() {
  const parts = groupApiRows('Button group', [
    { name: 'ButtonGroupText children', kind: 'ReactNode', notes: '' },
    { name: 'ButtonGroup orientation', kind: 'horizontal', notes: '' },
  ])

  expect(parts[0]?.partName).toBe('ButtonGroup')
}

describe('groupApiRows', function describeGroupApiRows() {
  test('keeps plain props under the control', keepsPlainPropsUnderTheControl)
  test('separates the props of each part', separatesThePropsOfEachPart)
  test('puts the control before its helpers', putsTheControlBeforeItsHelpers)
})

import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { GradientPicker } from './gradient-picker'

type Copy = Parameters<typeof GradientPicker>[0]['copy']

async function showsTheOpeningStops() {
  const view = await render(
    <GradientPicker copy={copy} startingKind="linear" />,
  )

  expect(view.getByText('Color stops')).toBeTruthy()
  expect(view.getByLabelText('Stop count').props.children).toBe('2')
  expect(view.getByRole('button', { name: 'Linear' })).toBeTruthy()
}

async function addsAStopAndSwitchesKind() {
  const view = await render(
    <GradientPicker copy={copy} startingKind="linear" />,
  )

  await fireEvent.press(view.getByRole('button', { name: 'Add stop' }))
  await fireEvent.press(view.getByRole('button', { name: 'Linear' }))

  expect(view.getByLabelText('Stop count').props.children).toBe('3')
  expect(view.getByRole('button', { name: 'Radial' })).toBeTruthy()
}

describe('GradientPicker', function describeGradientPicker() {
  test('shows the opening stops', showsTheOpeningStops)
  test('adds a stop and switches kind', addsAStopAndSwitchesKind)
})

const copy: Copy = {
  addStop: 'Add stop',
  colors: ['#f00', '#0f0', '#00f'],
  linear: 'Linear',
  radial: 'Radial',
  removeStop: 'Remove stop',
  stopCountLabel: 'Stop count',
  stopsHeading: 'Color stops',
}

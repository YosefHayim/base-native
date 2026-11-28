import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { Toggle } from './toggle'

async function reportsThePressedState() {
  const view = await render(
    <Toggle entrance="none" pressed>
      Bold
    </Toggle>,
  )

  expect(view.getByRole('togglebutton')).toHaveProp('accessibilityState', {
    disabled: false,
    selected: true,
  })
}

async function reportsTheNextPressedState() {
  const onPressedChange = vi.fn()
  const view = await render(
    <Toggle entrance="none" onPressedChange={onPressedChange}>
      Bold
    </Toggle>,
  )

  await fireEvent.press(view.getByRole('togglebutton'))

  expect(onPressedChange).toHaveBeenCalledWith(true)
}

async function blocksPressWhenDisabled() {
  const onPressedChange = vi.fn()
  const view = await render(
    <Toggle disabled entrance="none" onPressedChange={onPressedChange}>
      Bold
    </Toggle>,
  )

  await fireEvent.press(view.getByRole('togglebutton'))

  expect(onPressedChange).not.toHaveBeenCalled()
}

describe('Toggle', function describeToggle() {
  test('reports the pressed state', reportsThePressedState)
  test('reports the next pressed state', reportsTheNextPressedState)
  test('blocks press when disabled', blocksPressWhenDisabled)
})

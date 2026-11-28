import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { Switch } from './switch'

async function reportsTheOnState() {
  const view = await render(<Switch entrance="none" isOn onToggle={vi.fn()} />)

  expect(view.getByRole('switch').props['accessibilityState']).toEqual({
    checked: true,
    disabled: false,
  })
}

async function callsToggleWithTheNextState() {
  const onToggle = vi.fn()
  const view = await render(
    <Switch entrance="none" isOn={false} onToggle={onToggle} />,
  )

  await fireEvent.press(view.getByRole('switch'))

  expect(onToggle).toHaveBeenCalledWith(true)
}

async function blocksPressWhenDisabled() {
  const onToggle = vi.fn()
  const view = await render(
    <Switch entrance="none" isDisabled isOn={false} onToggle={onToggle} />,
  )

  await fireEvent.press(view.getByRole('switch'))

  expect(onToggle).not.toHaveBeenCalled()
}

describe('Switch', function describeSwitch() {
  test('reports the on state', reportsTheOnState)
  test('calls onToggle with the next state', callsToggleWithTheNextState)
  test('blocks press when disabled', blocksPressWhenDisabled)
})

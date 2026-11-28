import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { Checkbox } from './checkbox'

async function callsOnCheckedChange() {
  const onCheckedChange = vi.fn()
  const view = await render(
    <Checkbox onCheckedChange={onCheckedChange}>Accept</Checkbox>,
  )

  await fireEvent.press(view.getByRole('checkbox'))

  expect(onCheckedChange).toHaveBeenCalledWith(true)
}

async function blocksPressWhenDisabled() {
  const onCheckedChange = vi.fn()
  const view = await render(
    <Checkbox checked disabled onCheckedChange={onCheckedChange}>
      Accept
    </Checkbox>,
  )

  await fireEvent.press(view.getByRole('checkbox'))

  expect(onCheckedChange).not.toHaveBeenCalled()
}

describe('Checkbox', function describeCheckbox() {
  test('calls onCheckedChange', callsOnCheckedChange)
  test('blocks press when disabled', blocksPressWhenDisabled)
})

import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { Button } from './button'

async function rendersTheLabel() {
  const view = await render(<Button label="Save" />)

  expect(view.getByText('Save')).toBeTruthy()
}

async function callsOnPress() {
  const onPress = vi.fn()
  const view = await render(<Button label="Save" onPress={onPress} />)

  await fireEvent.press(view.getByRole('button'))

  expect(onPress).toHaveBeenCalledTimes(1)
}

async function blocksPressWhenDisabled() {
  const onPress = vi.fn()
  const view = await render(
    <Button isDisabled label="Save" onPress={onPress} />,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(onPress).not.toHaveBeenCalled()
}

describe('Button', function describeButton() {
  test('renders the label', rendersTheLabel)
  test('calls onPress', callsOnPress)
  test('blocks press when disabled', blocksPressWhenDisabled)
})

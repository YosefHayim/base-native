import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from './input-group'

async function reportsTypedTextAndButtonPress() {
  const onChangeText = vi.fn()
  const onPress = vi.fn()
  const view = await render(
    <InputGroup>
      <InputGroupAddon>@</InputGroupAddon>
      <InputGroupInput placeholder="Username" onChangeText={onChangeText} />
      <InputGroupButton onPress={onPress}>Go</InputGroupButton>
    </InputGroup>,
  )

  await fireEvent.changeText(view.getByPlaceholderText('Username'), 'ada')
  await fireEvent.press(view.getByRole('button', { name: 'Go' }))

  expect(onChangeText).toHaveBeenCalledWith('ada')
  expect(onPress).toHaveBeenCalledTimes(1)
}

async function blocksTheButtonWhenDisabled() {
  const onPress = vi.fn()
  const view = await render(
    <InputGroup disabled>
      <InputGroupInput placeholder="Username" />
      <InputGroupButton onPress={onPress}>Go</InputGroupButton>
    </InputGroup>,
  )

  await fireEvent.press(view.getByRole('button', { name: 'Go' }))

  expect(onPress).not.toHaveBeenCalled()
}

describe('InputGroup', function describeInputGroup() {
  test('reports typed text and button press', reportsTypedTextAndButtonPress)
  test('blocks the button when disabled', blocksTheButtonWhenDisabled)
})

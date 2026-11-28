import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { Textarea } from './textarea'

async function showsThePlaceholder() {
  const view = await render(
    <Textarea entrance="none" placeholder="Write a note" />,
  )

  expect(view.getByPlaceholderText('Write a note')).toBeTruthy()
}

async function reportsTypedText() {
  const onChangeText = vi.fn()
  const view = await render(
    <Textarea
      entrance="none"
      onChangeText={onChangeText}
      placeholder="Write a note"
    />,
  )

  await fireEvent.changeText(
    view.getByPlaceholderText('Write a note'),
    'A longer note',
  )

  expect(onChangeText).toHaveBeenCalledWith('A longer note')
}

async function blocksTypingWhenDisabled() {
  const view = await render(
    <Textarea disabled entrance="none" placeholder="Write a note" />,
  )

  const field = view.getByPlaceholderText('Write a note')

  expect(field.props['multiline']).toBe(true)
  expect(field.props['editable']).toBe(false)
  expect(field.props['accessibilityState']).toEqual({ disabled: true })
}

describe('Textarea', function describeTextarea() {
  test('shows the placeholder', showsThePlaceholder)
  test('reports typed text', reportsTypedText)
  test('blocks typing when disabled', blocksTypingWhenDisabled)
})

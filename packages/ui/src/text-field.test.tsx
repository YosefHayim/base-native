import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { TextField } from './text-field'

async function showsTheLabelAndPlaceholder() {
  const view = await render(
    <TextField
      entrance="none"
      label="Email"
      onType={vi.fn()}
      placeholder="you@example.com"
      typedText=""
    />,
  )

  expect(view.getByText('Email')).toBeTruthy()
  expect(view.getByPlaceholderText('you@example.com')).toBeTruthy()
}

async function reportsTypedText() {
  const onType = vi.fn()
  const view = await render(
    <TextField
      entrance="none"
      label="Email"
      onType={onType}
      placeholder="you@example.com"
      typedText=""
    />,
  )

  await fireEvent.changeText(
    view.getByPlaceholderText('you@example.com'),
    'mira@example.com',
  )

  expect(onType).toHaveBeenCalledWith('mira@example.com')
}

async function hidesPasswordAndBlocksTyping() {
  const view = await render(
    <TextField
      entrance="none"
      isDisabled
      label="Password"
      onType={vi.fn()}
      placeholder="Your password"
      typedText=""
      fieldKind="password"
    />,
  )

  const field = view.getByLabelText('Password')

  expect(field.props['secureTextEntry']).toBe(true)
  expect(field.props['editable']).toBe(false)
  expect(field.props['accessibilityState']).toEqual({ disabled: true })
}

describe('TextField', function describeTextField() {
  test('shows the label and placeholder', showsTheLabelAndPlaceholder)
  test('reports typed text', reportsTypedText)
  test(
    'hides passwords and blocks typing when disabled',
    hidesPasswordAndBlocksTyping,
  )
})

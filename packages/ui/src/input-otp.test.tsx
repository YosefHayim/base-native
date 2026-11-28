import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from './input-otp'

async function reportsTheTypedCode() {
  const onChange = vi.fn()
  const view = await render(
    <InputOTP maxLength={4} onChange={onChange}>
      {createSlots()}
    </InputOTP>,
  )
  const field = view.container.queryAll(isTextInput)[0]!

  await fireEvent.changeText(field, '12ab')

  expect(onChange).toHaveBeenCalledWith('12ab')
}

async function showsThePassedCodeInSlots() {
  const view = await render(
    <InputOTP maxLength={4} value="12ab">
      {createSlots()}
    </InputOTP>,
  )

  expect(view.getByText('1')).toBeTruthy()
  expect(view.getByText('2')).toBeTruthy()
  expect(view.getByText('a')).toBeTruthy()
  expect(view.getByText('b')).toBeTruthy()
}

describe('InputOTP', function describeInputOTP() {
  test('reports the typed code', reportsTheTypedCode)
  test('shows the passed code in slots', showsThePassedCodeInSlots)
})

function createSlots() {
  return (
    <InputOTPGroup>
      <InputOTPSlot index={0} />
      <InputOTPSlot index={1} />
      <InputOTPSeparator />
      <InputOTPSlot index={2} />
      <InputOTPSlot index={3} />
    </InputOTPGroup>
  )
}

function isTextInput(instance: { type: string }) {
  return instance.type == 'TextInput'
}

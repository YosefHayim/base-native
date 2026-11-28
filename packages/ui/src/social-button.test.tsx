import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { SocialButton } from './social-button'

async function showsTheLabel() {
  const view = await render(
    <SocialButton
      entrance="none"
      label="Continue with Google"
      platform="google"
    />,
  )

  expect(view.getByText('Continue with Google')).toBeTruthy()
  expect(view.getByRole('button')).toBeTruthy()
}

async function callsOnPress() {
  const onPress = vi.fn()
  const view = await render(
    <SocialButton
      entrance="none"
      label="Continue with Apple"
      onPress={onPress}
      platform="apple"
    />,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(onPress).toHaveBeenCalledTimes(1)
}

async function reportsTheDisabledState() {
  const view = await render(
    <SocialButton
      entrance="none"
      isDisabled
      label="Continue with Google"
      platform="google"
    />,
  )

  expect(view.getByRole('button').props['accessibilityState']).toEqual({
    disabled: true,
  })
}

describe('SocialButton', function describeSocialButton() {
  test('shows the label', showsTheLabel)
  test('calls onPress', callsOnPress)
  test('reports the disabled state', reportsTheDisabledState)
})

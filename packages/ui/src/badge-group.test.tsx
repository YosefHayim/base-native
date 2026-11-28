import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { BadgeGroup } from './badge-group'

async function showsTheBadgeAndLabel() {
  const view = await render(<BadgeGroup badge="3" label="New updates" />)

  expect(view.getByText('3')).toBeTruthy()
  expect(view.getByText('New updates')).toBeTruthy()
}

async function callsOnPressWhenPressable() {
  const onPress = vi.fn()
  const view = await render(
    <BadgeGroup badge="3" label="New updates" onPress={onPress} />,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(onPress).toHaveBeenCalledTimes(1)
}

describe('BadgeGroup', function describeBadgeGroup() {
  test('shows the badge and label', showsTheBadgeAndLabel)
  test('calls onPress when pressable', callsOnPressWhenPressable)
})

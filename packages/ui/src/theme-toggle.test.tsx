import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { ThemeToggle } from './theme-toggle'

async function showsTheLabelledButton() {
  const view = await render(
    <ThemeToggle
      label="Switch to dark"
      onThemeModeChange={vi.fn()}
      themeMode="light"
    />,
  )

  expect(view.getByLabelText('Switch to dark')).toBeTruthy()
}

async function asksForDarkFromLight() {
  const onThemeModeChange = vi.fn()
  const view = await render(
    <ThemeToggle
      label="Change theme"
      onThemeModeChange={onThemeModeChange}
      themeMode="light"
    />,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(onThemeModeChange).toHaveBeenCalledWith('dark')
}

async function asksForLightFromDark() {
  const onThemeModeChange = vi.fn()
  const view = await render(
    <ThemeToggle
      label="Change theme"
      onThemeModeChange={onThemeModeChange}
      themeMode="dark"
    />,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(onThemeModeChange).toHaveBeenCalledWith('light')
}

describe('ThemeToggle', function describeThemeToggle() {
  test('shows the labelled button', showsTheLabelledButton)
  test('asks for dark from light', asksForDarkFromLight)
  test('asks for light from dark', asksForLightFromDark)
})

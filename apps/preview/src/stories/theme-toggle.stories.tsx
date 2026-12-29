import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { type ThemeMode, ThemeToggle } from 'touchmade/theme-toggle'

import copy from '@/copy/theme-toggle.json'
import { storeThemeMode } from '@/docs/theme-document'
import { ThemeToggleShowcase } from '@/pages/theme-toggle-showcase'

import { rememberBrowser, removeViewTransitions } from './old-browser'

const quickMilliseconds = 300
const longerThanTheMovement = 1200
const longestMovementOnASlowComputer = 10_000

interface TwoTogglesProps {
  onThemeChange: (themeMode: ThemeMode) => void
}

const rememberTheme = fn()

const meta = {
  title: 'Theme toggle',
  component: TwoToggles,
  args: { onThemeChange: rememberTheme },
  beforeEach() {
    const restoreBrowser = rememberBrowser()

    rememberTheme.mockClear()
    storeThemeMode('light')

    return function restorePage() {
      restoreBrowser()
      storeThemeMode('light')
    }
  },
} satisfies Meta<typeof TwoToggles>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function TwoToggles({ onThemeChange }: TwoTogglesProps) {
  const [colorMode, setColorMode] = useState<ThemeMode>('light')

  function changeTheme(themeMode: ThemeMode) {
    onThemeChange(themeMode)
    setColorMode(themeMode)
  }

  return (
    <View style={looks.toggles}>
      <Text>{colorMode}</Text>
      <ThemeToggle
        colorMode={colorMode}
        duration={quickMilliseconds}
        label="First"
        spread="wave"
        onColorModeChange={changeTheme}
      />
      <ThemeToggle
        colorMode={colorMode}
        duration={quickMilliseconds}
        label="Second"
        spread="rings"
        onColorModeChange={changeTheme}
      />
    </View>
  )
}

async function waitForMovementToEnd() {
  // Nothing moves yet right after a press, so an early look would see no
  // movement. A slow computer needs longer than this time.
  await new Promise(function endMovement(resolve) {
    setTimeout(resolve, longerThanTheMovement)
  })

  await waitFor(expectNothingLeft, { timeout: longestMovementOnASlowComputer })
}

function listMovements() {
  return document.getAnimations().filter(function isOfThePage({ effect }) {
    return effect instanceof KeyframeEffect && effect.pseudoElement != null
  })
}

async function expectNothingLeft() {
  await expect(document.querySelector('[role=dialog]')).toBeNull()
  await expect(listMovements()).toEqual([])
}

async function pressOnce({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'First' }))
  await waitForMovementToEnd()

  await expect(canvas.getByText('dark')).toBeVisible()
  await expect(rememberTheme.mock.calls).toEqual([['dark']])
  await expectNothingLeft()
}

async function pressOnceWithoutViewTransitions(step: PlayStep) {
  removeViewTransitions()
  await pressOnce(step)
}

async function pressAgainInTheMiddle({ canvas, userEvent }: PlayStep) {
  const toggle = canvas.getByRole('button', { name: 'First' })

  toggle.focus()
  await userEvent.keyboard('{Enter}')
  await new Promise(function reachTheMiddle(resolve) {
    setTimeout(resolve, quickMilliseconds / 2)
  })
  toggle.click()
  await waitForMovementToEnd()

  await expect(canvas.getByText('light')).toBeVisible()
  await expect(rememberTheme.mock.calls).toEqual([['dark'], ['light']])
  await expectNothingLeft()
}

async function pressAgainWithoutViewTransitions(step: PlayStep) {
  removeViewTransitions()
  await pressAgainInTheMiddle(step)
}

async function pressTwiceAtOnce({ canvas }: PlayStep) {
  const toggle = canvas.getByRole('button', { name: 'First' })

  toggle.click()
  toggle.click()
  await waitForMovementToEnd()

  await expect(canvas.getByText('light')).toBeVisible()
  await expect(rememberTheme.mock.calls).toEqual([['dark'], ['light']])
  await expectNothingLeft()
}

// The browser takes its picture of the old page a moment after the press.
async function pressAgainBeforeThePicture({ canvas }: PlayStep) {
  const toggle = canvas.getByRole('button', { name: 'First' })
  const startTransition = document.startViewTransition.bind(document)

  document.startViewTransition = function startAndPressAgain(showNewTheme) {
    const movement = startTransition(showNewTheme)

    document.startViewTransition = startTransition
    toggle.click()

    return movement
  }

  toggle.click()
  await waitForMovementToEnd()

  await expect(canvas.getByText('light')).toBeVisible()
  await expect(rememberTheme.mock.calls).toEqual([['dark'], ['light']])
  await expectNothingLeft()
}

async function useBothToggles({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'First' }))
  await waitForMovementToEnd()
  await userEvent.click(canvas.getByRole('button', { name: 'Second' }))
  await waitForMovementToEnd()

  await expect(canvas.getByText('light')).toBeVisible()
  await expect(rememberTheme.mock.calls).toEqual([['dark'], ['light']])
}

async function hearWhichThemeIsOn({ canvas, userEvent }: PlayStep) {
  const toggle = canvas.getByRole('button', { name: 'First' })

  await expect(toggle).toHaveAccessibleDescription('Light theme is on')
  await userEvent.click(toggle)

  await waitFor(function hearTheDarkTheme() {
    return expect(toggle).toHaveAccessibleDescription('Dark theme is on')
  })
  await waitForMovementToEnd()
}

async function changeThePage({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: `${copy.showcaseWay} eclipse` }),
  )
  await waitForMovementToEnd()

  await expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
  await expect(window.localStorage.getItem('touchmade-theme')).toBe('dark')
  await expectNothingLeft()
}

function showShowcase() {
  return <ThemeToggleShowcase />
}

export const PressChangesTheThemeOnce: Story = { play: pressOnce }

export const WithoutViewTransitions: Story = {
  play: pressOnceWithoutViewTransitions,
}

export const SecondPressInTheMiddle: Story = { play: pressAgainInTheMiddle }

export const SecondPressWithoutViewTransitions: Story = {
  play: pressAgainWithoutViewTransitions,
}

export const TwoPressesAtOnce: Story = { play: pressTwiceAtOnce }

export const SecondPressBeforeThePicture: Story = {
  play: pressAgainBeforeThePicture,
}

export const SeveralTogglesOnOnePage: Story = { play: useBothToggles }

export const SaysWhichThemeIsOn: Story = { play: hearWhichThemeIsOn }

export const ShowcaseChangesTheWholePage: Story = {
  render: showShowcase,
  play: changeThePage,
}

const looks = StyleSheet.create({
  toggles: {
    flexDirection: 'row',
    gap: 12,
  },
})

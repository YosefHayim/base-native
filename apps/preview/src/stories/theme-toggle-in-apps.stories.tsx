import type { Meta, StoryObj } from '@storybook/react-native'
import { DirectionProvider } from 'base-native/direction'
import { type ThemeMode, ThemeToggle } from 'base-native/theme-toggle'
import { useThemeSpread } from 'base-native/use-theme-spread'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, fn } from 'storybook/test'

import { rememberBrowser, removeViewTransitions } from './old-browser'

const quickMilliseconds = 300
const slowMilliseconds = 1000
const longerThanTheMovement = 1200

interface SavedApp {
  colorMode: ThemeMode
  noteCount: number
}

const rememberChange = fn()

const meta = {
  title: 'Theme toggle in different apps',
  component: LeavingToggle,
  beforeEach() {
    rememberChange.mockClear()

    return rememberBrowser()
  },
} satisfies Meta<typeof LeavingToggle>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// A menu that closes, or a screen that is left, takes its toggle away.
function LeavingToggle() {
  const [colorMode, setColorMode] = useState<ThemeMode>('light')
  const [isOpen, setIsOpen] = useState(true)

  function changeTheme(themeMode: ThemeMode) {
    rememberChange(themeMode)
    setColorMode(themeMode)
  }

  function leave() {
    setIsOpen(false)
  }

  return (
    <View>
      <Text>{colorMode}</Text>
      <Pressable accessibilityRole="button" onPress={leave}>
        <Text>Leave</Text>
      </Pressable>
      {isOpen && (
        <ThemeToggle
          colorMode={colorMode}
          duration={quickMilliseconds}
          label="Theme"
          spread="wave"
          onColorModeChange={changeTheme}
        />
      )}
    </View>
  )
}

// The app keeps the theme and the notes together, so an old callback would
// bring back an old number of notes.
function ToggleOfBusyApp() {
  const [saved, setSaved] = useState<SavedApp>({
    colorMode: 'light',
    noteCount: 0,
  })

  function changeTheme(themeMode: ThemeMode) {
    setSaved({ ...saved, colorMode: themeMode })
  }

  function addNote() {
    setSaved({ ...saved, noteCount: saved.noteCount + 1 })
  }

  return (
    <View>
      <Text>{`${saved.colorMode}, ${saved.noteCount} notes`}</Text>
      <Pressable accessibilityRole="button" onPress={addNote}>
        <Text>Add a note</Text>
      </Pressable>
      <ThemeToggle
        colorMode={saved.colorMode}
        duration={quickMilliseconds}
        label="Theme"
        spread="wave"
        onColorModeChange={changeTheme}
      />
    </View>
  )
}

function ToggleThatForgetsTheTheme() {
  return (
    <ThemeToggle
      colorMode="light"
      duration={quickMilliseconds}
      label="Theme"
      spread="wave"
      onColorModeChange={rememberChange}
    />
  )
}

function ButtonWithoutItsRef() {
  const [colorMode, setColorMode] = useState<ThemeMode>('light')

  const { changeTheme, layer } = useThemeSpread({
    colorMode,
    onColorModeChange: setColorMode,
    spread: 'circle',
  })

  return (
    <View>
      <Text>{colorMode}</Text>
      <Pressable accessibilityRole="button" onPress={changeTheme}>
        <Text>Theme</Text>
      </Pressable>
      {layer}
    </View>
  )
}

function RightToLeftToggles() {
  const [colorMode, setColorMode] = useState<ThemeMode>('light')

  return (
    <DirectionProvider direction="rtl" entrance="none" style={looks.toggles}>
      <ThemeToggle
        colorMode={colorMode}
        duration={slowMilliseconds}
        label="Side"
        spread="from-start"
        onColorModeChange={setColorMode}
      />
      <ThemeToggle
        colorMode={colorMode}
        duration={slowMilliseconds}
        label="Circle"
        spread="circle"
        onColorModeChange={setColorMode}
      />
    </DirectionProvider>
  )
}

function ToggleWithoutASpread() {
  const [colorMode, setColorMode] = useState<ThemeMode>('light')

  return (
    <View>
      <Text>{colorMode}</Text>
      <ThemeToggle
        colorMode={colorMode}
        label="Theme"
        onColorModeChange={setColorMode}
      />
    </View>
  )
}

async function wait(milliseconds: number) {
  await new Promise(function endWaiting(resolve) {
    setTimeout(resolve, milliseconds)
  })
}

async function leaveWithThePress({ canvas }: PlayStep) {
  canvas.getByRole('button', { name: 'Theme' }).click()
  canvas.getByRole('button', { name: 'Leave' }).click()
  await wait(longerThanTheMovement)

  await expect(canvas.queryByRole('button', { name: 'Theme' })).toBeNull()
  await expect(canvas.getByText('dark')).toBeVisible()
  await expect(rememberChange.mock.calls).toEqual([['dark']])
}

async function leaveInTheMiddle({ canvas }: PlayStep) {
  removeViewTransitions()
  canvas.getByRole('button', { name: 'Theme' }).click()
  await wait(quickMilliseconds / 2)
  canvas.getByRole('button', { name: 'Leave' }).click()
  await wait(longerThanTheMovement)

  await expect(canvas.getByText('dark')).toBeVisible()
  await expect(rememberChange.mock.calls).toEqual([['dark']])
  await expect(document.querySelector('[role=dialog]')).toBeNull()
}

async function addNoteInTheMiddle({ canvas }: PlayStep) {
  removeViewTransitions()
  canvas.getByRole('button', { name: 'Theme' }).click()
  await wait(quickMilliseconds / 2)
  canvas.getByRole('button', { name: 'Add a note' }).click()
  await wait(longerThanTheMovement)

  await expect(canvas.getByText('dark, 1 notes')).toBeVisible()
}

async function pressTwiceWithoutAnAnswer({ canvas, userEvent }: PlayStep) {
  const toggle = canvas.getByRole('button', { name: 'Theme' })

  await userEvent.click(toggle)
  await wait(longerThanTheMovement)
  await userEvent.click(toggle)
  await wait(longerThanTheMovement)

  await expect(rememberChange.mock.calls).toEqual([['dark'], ['dark']])
  await expect(document.querySelector('[role=dialog]')).toBeNull()
}

async function pressTwiceWithoutAnAnswerOrTransitions(step: PlayStep) {
  removeViewTransitions()
  await pressTwiceWithoutAnAnswer(step)
}

async function pressButtonWithoutItsRef({ canvas }: PlayStep) {
  const button = canvas.getByRole('button', { name: 'Theme' })

  button.click()
  await expect(await canvas.findByText('dark')).toBeVisible()
  button.click()
  await expect(await canvas.findByText('light')).toBeVisible()
}

async function readSpreadHalfway() {
  await wait(slowMilliseconds / 2)

  const spread = document.querySelector('[role=dialog] path')

  if (spread == null) {
    throw new Error('Nothing spreads over the screen')
  }

  return spread.getBoundingClientRect()
}

async function startAtTheRight({ canvas }: PlayStep) {
  removeViewTransitions()
  canvas.getByRole('button', { name: 'Side' }).click()

  const spread = await readSpreadHalfway()

  await expect(spread.left).toBeGreaterThan(0)
  await expect(spread.right).toBeCloseTo(window.innerWidth, 0)
  await wait(longerThanTheMovement)
}

async function startAtTheButton({ canvas }: PlayStep) {
  const toggle = canvas.getByRole('button', { name: 'Circle' })
  const button = toggle.getBoundingClientRect()

  removeViewTransitions()
  toggle.click()

  const spread = await readSpreadHalfway()
  const spreadMiddleX = spread.left + spread.width / 2
  const spreadMiddleY = spread.top + spread.height / 2

  await expect(spreadMiddleX).toBeCloseTo(button.left + button.width / 2, 0)
  await expect(spreadMiddleY).toBeCloseTo(button.top + button.height / 2, 0)
  await wait(longerThanTheMovement)
}

async function spreadForTheGivenTime({ canvas }: PlayStep) {
  canvas.getByRole('button', { name: 'Side' }).click()
  await wait(slowMilliseconds / 2)

  const movingPictures = document
    .getAnimations()
    .filter(function isLong(mover) {
      return mover.effect?.getTiming().duration == slowMilliseconds
    })

  await expect(movingPictures).toHaveLength(2)
  await wait(longerThanTheMovement)
  await expect(document.getAnimations()).toEqual([])
}

async function changeAtOnce({ canvas }: PlayStep) {
  canvas.getByRole('button', { name: 'Theme' }).click()

  await expect(await canvas.findByText('dark')).toBeVisible()
  await wait(quickMilliseconds / 3)
  await expect(document.querySelector('[role=dialog]')).toBeNull()
  await expect(document.getAnimations()).toEqual([])
}

function showWithoutASpread() {
  return <ToggleWithoutASpread />
}

function showBusyApp() {
  return <ToggleOfBusyApp />
}

function showForgetfulApp() {
  return <ToggleThatForgetsTheTheme />
}

function showButtonWithoutItsRef() {
  return <ButtonWithoutItsRef />
}

function showRightToLeft() {
  return <RightToLeftToggles />
}

export const ToggleLeavesWithThePress: Story = { play: leaveWithThePress }

export const ToggleLeavesInTheMiddle: Story = { play: leaveInTheMiddle }

export const AppChangesInTheMiddle: Story = {
  render: showBusyApp,
  play: addNoteInTheMiddle,
}

export const AppForgetsTheTheme: Story = {
  render: showForgetfulApp,
  play: pressTwiceWithoutAnAnswer,
}

export const AppForgetsTheThemeWithoutViewTransitions: Story = {
  render: showForgetfulApp,
  play: pressTwiceWithoutAnAnswerOrTransitions,
}

export const ButtonWithoutARefStillWorks: Story = {
  render: showButtonWithoutItsRef,
  play: pressButtonWithoutItsRef,
}

export const RightToLeftStartsAtTheRight: Story = {
  render: showRightToLeft,
  play: startAtTheRight,
}

export const SpreadStartsAtTheButton: Story = {
  render: showRightToLeft,
  play: startAtTheButton,
}

export const SpreadTakesTheGivenTime: Story = {
  render: showRightToLeft,
  play: spreadForTheGivenTime,
}

export const WithoutASpreadItChangesAtOnce: Story = {
  render: showWithoutASpread,
  play: changeAtOnce,
}

const looks = StyleSheet.create({
  toggles: {
    flexDirection: 'row',
    gap: 12,
  },
})

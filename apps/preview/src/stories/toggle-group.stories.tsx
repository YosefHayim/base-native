import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Animated, View } from 'react-native'
import { expect, spyOn, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/toggle-group.json'
import { ToggleGroupPreview } from '@/pages/toggle-group-preview'
import { AppWithMotion } from './app-with-motion'

const TOGGLE_CHOICES = [copy.left, copy.center, copy.right]

function showChoice(choice: string) {
  return (
    <ToggleGroupItem key={choice} value={choice}>
      {choice}
    </ToggleGroupItem>
  )
}

function showOutlineGroup() {
  return (
    <ToggleGroup defaultValue={copy.left} type="single" variant="outline">
      {TOGGLE_CHOICES.map(showChoice)}
    </ToggleGroup>
  )
}

function showVerticalGroup() {
  return (
    <ToggleGroup
      defaultValue={copy.center}
      orientation="vertical"
      type="single"
    >
      {TOGGLE_CHOICES.map(showChoice)}
    </ToggleGroup>
  )
}

function showMultipleGroup() {
  return (
    <ToggleGroup defaultValue={[copy.left, copy.right]} type="multiple">
      {TOGGLE_CHOICES.map(showChoice)}
    </ToggleGroup>
  )
}

function showSpacedGroup() {
  return (
    <ToggleGroup
      defaultValue={copy.left}
      spacing={design.actionGap}
      type="single"
      variant="outline"
    >
      {TOGGLE_CHOICES.map(showChoice)}
    </ToggleGroup>
  )
}

const meta = {
  title: 'Toggle group',
  component: ToggleGroupPreview,
} satisfies Meta<typeof ToggleGroupPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const CHOICES_ARE_MEASURED_WITHIN = 100

// How strongly the fill behind the words shows, and null while the fill travels:
// then the choice has no fill of its own.
function readFill(choice: HTMLElement) {
  const fill = choice.querySelector(':scope > :not([dir])')

  if (fill == null) {
    return null
  }

  return window.getComputedStyle(fill).opacity
}

async function pickCenter({ canvas, userEvent }: PlayStep) {
  const left = canvas.getByRole('button', { name: copy.left })
  const center = canvas.getByRole('button', { name: copy.center })

  await new Promise(function waitUntilChoicesAreMeasured(resolve) {
    setTimeout(resolve, CHOICES_ARE_MEASURED_WITHIN)
  })

  await userEvent.click(center)

  await waitFor(async function fillTravels() {
    await expect(readFill(center)).toBeNull()
  })

  await waitFor(async function fillLiesOnCenterOnly() {
    await expect(readFill(center)).toBe('1')
    await expect(readFill(left)).toBe('0')
  })
}

export const Single: Story = {
  play: pickCenter,
}

// How much of the chosen color is seen in a toggle: 1 is all of it.
function readSeenFill(toggle: HTMLElement): number {
  let plate = toggle.firstElementChild
  let seenShare = 1

  while (plate != null) {
    seenShare *= Number(window.getComputedStyle(plate).opacity)
    plate = plate.firstElementChild
  }

  return seenShare
}

const TIME_TO_STAND_STILL = 1500

// The right fill can also show for a moment on the way, so it looks only later.
async function expectRightFilledAtRest(canvas: PlayStep['canvas']) {
  await new Promise(function waitForTheEnd(finishWait) {
    setTimeout(finishWait, TIME_TO_STAND_STILL)
  })

  const seenFills = TOGGLE_CHOICES.map(function readFill(choice) {
    return readSeenFill(canvas.getByRole('button', { name: choice }))
  })

  await expect(seenFills).toEqual([0, 0, 1])
}

async function chooseWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const right = canvas.getByRole('button', { name: copy.right })

  right.focus()
  await userEvent.keyboard('{Enter}')
  await expect(right).toHaveAttribute('aria-pressed', 'true')

  await expectRightFilledAtRest(canvas)
}

const HALF_A_FADE = 90

async function changeItsMindTwice({ canvas, userEvent }: PlayStep) {
  const left = canvas.getByRole('button', { name: copy.left })
  const center = canvas.getByRole('button', { name: copy.center })
  const right = canvas.getByRole('button', { name: copy.right })

  for (const choice of [center, left, center, right]) {
    await userEvent.click(choice)
    await new Promise(function pressAgainOnTheWay(finishWait) {
      setTimeout(finishWait, HALF_A_FADE)
    })
  }

  await expectRightFilledAtRest(canvas)
}

export const FillStaysAfterQuickPresses: Story = {
  render: showOutlineGroup,
  play: changeItsMindTwice,
}

const ALIGN_RIGHT = 'Align right'

function GroupChosenByTheApp() {
  const [side, setSide] = useState(copy.left)

  function alignRight() {
    setSide(copy.right)
  }

  return (
    <View>
      <ToggleGroup
        onValueChange={setSide}
        type="single"
        value={side}
        variant="outline"
      >
        {TOGGLE_CHOICES.map(showChoice)}
      </ToggleGroup>
      <Button entrance="none" label={ALIGN_RIGHT} onPress={alignRight} />
    </View>
  )
}

async function chooseFromOutside({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: ALIGN_RIGHT }))
  await expectRightFilledAtRest(canvas)
}

export const FillFollowsAChoiceOfTheApp: Story = {
  render: GroupChosenByTheApp,
  play: chooseFromOutside,
}

export const FillStaysOnTheNewChoice: Story = {
  render: showOutlineGroup,
  play: chooseWithTheKeyboard,
}

export const FillStaysOnTheNewChoiceInAClassicApp: Story = {
  render: function showClassicGroup() {
    return (
      <AppWithMotion selection="classic">{showOutlineGroup()}</AppWithMotion>
    )
  },
  play: chooseWithTheKeyboard,
}

// In an app, the travel takes the fills of the toggles off the screen, and that
// stops their fade where it is. In a test React Native Web ends every fade at
// once, so here a fade that never arrives stands for the stopped one.
function stopEveryFade() {
  spyOn(Animated, 'timing').mockReturnValue({
    start() {},
    stop() {},
    reset() {},
  })
}

export const FillAfterStoppedFade: Story = {
  beforeEach: stopEveryFade,
  play: pickCenter,
}

export const Outline: Story = {
  render: showOutlineGroup,
}

export const Vertical: Story = {
  render: showVerticalGroup,
}

export const Multiple: Story = {
  render: showMultipleGroup,
}

export const Spaced: Story = {
  render: showSpacedGroup,
}

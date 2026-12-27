import type { Meta, StoryObj } from '@storybook/react-native'
import { design } from 'base-native/design'
import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'
import { expect } from 'storybook/test'

import copy from '@/copy/toggle-group.json'
import { ToggleGroupPreview } from '@/pages/toggle-group-preview'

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

async function pickCenter({ canvas, userEvent }: PlayStep) {
  const centerLabel = canvas.getByText(copy.center)

  await userEvent.click(centerLabel)

  const centerToggle = centerLabel.closest('[role]')
  const isToggleMissing = centerToggle == null

  if (isToggleMissing) {
    throw new Error('center toggle missing')
  }

  const pressedPlate = centerToggle.firstElementChild
  const isPlateMissing = pressedPlate == null

  if (isPlateMissing) {
    throw new Error('center plate missing')
  }

  const fadeWaitMilliseconds = 400

  await new Promise(function waitForPressedPlate(finishWait) {
    setTimeout(finishWait, fadeWaitMilliseconds)
  })

  const plateOpacity = window.getComputedStyle(pressedPlate).opacity

  await expect(plateOpacity).toBe('1')
}

export const Single: Story = {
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

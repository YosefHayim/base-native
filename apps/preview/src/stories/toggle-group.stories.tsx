import type { Meta, StoryObj } from '@storybook/react-native'
import { theme } from 'base-native/theme'
import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'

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
      spacing={theme.actionGap}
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

export const Single: Story = {}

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

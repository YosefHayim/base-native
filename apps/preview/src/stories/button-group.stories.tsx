import type { Meta, StoryObj } from '@storybook/react-native'
import {
  ButtonGroup,
  type ButtonGroupOrientation,
  ButtonGroupSeparator,
  ButtonGroupText,
} from 'base-native/button-group'
import { expect } from 'storybook/test'

import copy from '@/copy/button-group.json'

interface ButtonGroupStoryProps {
  orientation: ButtonGroupOrientation
}

function ButtonGroupStory({ orientation }: ButtonGroupStoryProps) {
  const isVertical = orientation == 'vertical'

  if (isVertical) {
    return (
      <ButtonGroup orientation={orientation}>
        <ButtonGroupText>{copy.leading}</ButtonGroupText>
        <ButtonGroupSeparator orientation="horizontal" />
        <ButtonGroupText>{copy.trailing}</ButtonGroupText>
      </ButtonGroup>
    )
  }

  return (
    <ButtonGroup orientation={orientation}>
      <ButtonGroupText>{copy.leading}</ButtonGroupText>
      <ButtonGroupSeparator orientation="vertical" />
      <ButtonGroupText>{copy.trailing}</ButtonGroupText>
    </ButtonGroup>
  )
}

const meta = {
  title: 'Button group',
  component: ButtonGroupStory,
  args: {
    orientation: 'horizontal',
  },
} satisfies Meta<typeof ButtonGroupStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheRow({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.leading)).toBeVisible()
  await expect(canvas.getByText(copy.trailing)).toBeVisible()
}

export const Horizontal: Story = {
  play: showTheRow,
}

export const Vertical: Story = {
  args: {
    orientation: 'vertical',
  },
}

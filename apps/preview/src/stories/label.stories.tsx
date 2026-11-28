import type { Meta, StoryObj } from '@storybook/react-native'
import { Label } from 'base-native/label'
import { expect } from 'storybook/test'

import copy from '@/copy/label.json'

const meta = {
  title: 'Label',
  component: Label,
  args: {
    children: copy.words,
    htmlFor: copy.controlId,
  },
} satisfies Meta<typeof Label>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheCaption({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.words)).toBeVisible()
}

export const Email: Story = {
  play: showTheCaption,
}

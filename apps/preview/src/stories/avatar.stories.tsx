import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/avatar.json'
import { AvatarPreview } from '@/pages/avatar-preview'

const meta = {
  title: 'Avatar',
  component: AvatarPreview,
} satisfies Meta<typeof AvatarPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheGroup({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.fallbackLetters)).toBeVisible()
  await expect(canvas.getByText(copy.extraCount)).toBeVisible()
}

export const Group: Story = {
  play: showTheGroup,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/badge-group.json'
import { BadgeGroupPreview } from '@/pages/badge-group-preview'

const meta = {
  title: 'Badge group',
  component: BadgeGroupPreview,
} satisfies Meta<typeof BadgeGroupPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function namesThePressRow(accessibleName: string) {
  return accessibleName.includes(copy.label)
}

async function openTheBadge({ canvas, userEvent }: PlayStep) {
  const row = canvas.getByRole('button', { name: namesThePressRow })

  await userEvent.click(row)

  await expect(canvas.getByText(copy.pressed)).toBeVisible()
}

export const Default: Story = {
  play: openTheBadge,
}

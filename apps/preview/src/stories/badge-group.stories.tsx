import type { Meta, StoryObj } from '@storybook/react-native'

import { BadgeGroupPreview } from '@/pages/badge-group-preview'

const meta = {
  title: 'Badge group',
  component: BadgeGroupPreview,
} satisfies Meta<typeof BadgeGroupPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

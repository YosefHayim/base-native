import type { Meta, StoryObj } from '@storybook/react-native'

import { AvatarPreview } from '@/pages/avatar-preview'

const meta = {
  title: 'Avatar',
  component: AvatarPreview,
} satisfies Meta<typeof AvatarPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Group: Story = {}

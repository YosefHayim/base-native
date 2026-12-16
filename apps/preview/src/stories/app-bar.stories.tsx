import type { Meta, StoryObj } from '@storybook/react-native'

import { AppBarPreview } from '@/pages/app-bar-preview'

const meta = {
  title: 'App bar',
  component: AppBarPreview,
} satisfies Meta<typeof AppBarPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

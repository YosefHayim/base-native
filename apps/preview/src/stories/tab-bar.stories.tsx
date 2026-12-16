import type { Meta, StoryObj } from '@storybook/react-native'

import { TabBarPreview } from '@/pages/tab-bar-preview'

const meta = {
  title: 'Tab bar',
  component: TabBarPreview,
} satisfies Meta<typeof TabBarPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

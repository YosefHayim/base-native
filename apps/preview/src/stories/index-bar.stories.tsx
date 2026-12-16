import type { Meta, StoryObj } from '@storybook/react-native'

import { IndexBarPreview } from '@/pages/index-bar-preview'

const meta = {
  title: 'Index bar',
  component: IndexBarPreview,
} satisfies Meta<typeof IndexBarPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

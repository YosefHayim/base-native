import type { Meta, StoryObj } from '@storybook/react-native'

import { PullToRefreshPreview } from '@/pages/pull-to-refresh-preview'

const meta = {
  title: 'Pull to refresh',
  component: PullToRefreshPreview,
} satisfies Meta<typeof PullToRefreshPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

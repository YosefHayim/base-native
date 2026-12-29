import type { Meta, StoryObj } from '@storybook/react-native'

import { PullToRefreshExamples } from '@/pages/pull-to-refresh-examples'

const meta = {
  title: 'Pull to refresh',
  component: PullToRefreshExamples,
} satisfies Meta<typeof PullToRefreshExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

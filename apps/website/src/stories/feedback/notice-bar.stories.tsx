import type { Meta, StoryObj } from '@storybook/react-native'

import { NoticeBarExamples } from '@/examples/feedback/notice-bar-examples'

const meta = {
  title: 'Notice bar',
  component: NoticeBarExamples,
} satisfies Meta<typeof NoticeBarExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

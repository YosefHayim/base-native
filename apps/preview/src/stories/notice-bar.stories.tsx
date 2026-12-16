import type { Meta, StoryObj } from '@storybook/react-native'

import { NoticeBarPreview } from '@/pages/notice-bar-preview'

const meta = {
  title: 'Notice bar',
  component: NoticeBarPreview,
} satisfies Meta<typeof NoticeBarPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

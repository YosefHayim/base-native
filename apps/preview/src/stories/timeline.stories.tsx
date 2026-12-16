import type { Meta, StoryObj } from '@storybook/react-native'

import { TimelinePreview } from '@/pages/timeline-preview'

const meta = {
  title: 'Timeline',
  component: TimelinePreview,
} satisfies Meta<typeof TimelinePreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

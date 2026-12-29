import type { Meta, StoryObj } from '@storybook/react-native'

import { TimelineExamples } from '@/examples/lists-and-tables/timeline-examples'

const meta = {
  title: 'Timeline',
  component: TimelineExamples,
} satisfies Meta<typeof TimelineExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

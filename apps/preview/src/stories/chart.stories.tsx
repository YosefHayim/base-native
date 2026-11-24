import type { Meta, StoryObj } from '@storybook/react-native'

import { ChartPreview } from '@/pages/chart-preview'

function ChartStory() {
  return <ChartPreview />
}

const meta = {
  title: 'Chart',
  component: ChartStory,
} satisfies Meta<typeof ChartStory>

export default meta

type Story = StoryObj<typeof meta>

export const Bars: Story = {}

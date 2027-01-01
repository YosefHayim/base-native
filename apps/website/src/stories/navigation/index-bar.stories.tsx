import type { Meta, StoryObj } from '@storybook/react-native'

import { IndexBarExamples } from '@/examples/navigation/index-bar-examples'

const meta = {
  title: 'Index bar',
  component: IndexBarExamples,
} satisfies Meta<typeof IndexBarExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

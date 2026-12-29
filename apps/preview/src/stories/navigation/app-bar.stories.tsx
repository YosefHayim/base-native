import type { Meta, StoryObj } from '@storybook/react-native'

import { AppBarExamples } from '@/examples/navigation/app-bar-examples'

const meta = {
  title: 'App bar',
  component: AppBarExamples,
} satisfies Meta<typeof AppBarExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

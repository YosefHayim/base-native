import type { Meta, StoryObj } from '@storybook/react-native'

import { FlagExamples } from '@/examples/icons/flag-examples'

const meta = {
  title: 'Flag',
  component: FlagExamples,
} satisfies Meta<typeof FlagExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Sizes: Story = {}

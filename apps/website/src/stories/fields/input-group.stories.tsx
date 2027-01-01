import type { Meta, StoryObj } from '@storybook/react-native'

import { InputGroupExamples } from '@/examples/fields/input-group-examples'

const meta = {
  title: 'Input group',
  component: InputGroupExamples,
} satisfies Meta<typeof InputGroupExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Composed: Story = {}

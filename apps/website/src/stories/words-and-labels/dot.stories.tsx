import type { Meta, StoryObj } from '@storybook/react-native'

import { DotExamples } from '@/examples/words-and-labels/dot-examples'

const meta = {
  title: 'Dot',
  component: DotExamples,
} satisfies Meta<typeof DotExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

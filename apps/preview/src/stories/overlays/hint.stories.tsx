import type { Meta, StoryObj } from '@storybook/react-native'

import { HintExamples } from '@/examples/overlays/hint-examples'

const meta = {
  title: 'Hint',
  component: HintExamples,
} satisfies Meta<typeof HintExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

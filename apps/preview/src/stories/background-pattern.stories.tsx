import type { Meta, StoryObj } from '@storybook/react-native'

import { BackgroundPatternExamples } from '@/pages/background-pattern-examples'

const meta = {
  title: 'Background pattern',
  component: BackgroundPatternExamples,
} satisfies Meta<typeof BackgroundPatternExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

import type { Meta, StoryObj } from '@storybook/react-native'

import { BackgroundPatternExamples } from './examples'

const meta = {
  title: 'Background pattern',
  component: BackgroundPatternExamples,
} satisfies Meta<typeof BackgroundPatternExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

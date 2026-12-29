import type { Meta, StoryObj } from '@storybook/react-native'

import { SpeedDialExamples } from '@/examples/buttons/speed-dial-examples'

const meta = {
  title: 'Speed dial',
  component: SpeedDialExamples,
} satisfies Meta<typeof SpeedDialExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

import type { Meta, StoryObj } from '@storybook/react-native'

import { WheelPickerExamples } from '@/pages/wheel-picker-examples'

const meta = {
  title: 'Wheel picker',
  component: WheelPickerExamples,
} satisfies Meta<typeof WheelPickerExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

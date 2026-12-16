import type { Meta, StoryObj } from '@storybook/react-native'

import { WheelPickerPreview } from '@/pages/wheel-picker-preview'

const meta = {
  title: 'Wheel picker',
  component: WheelPickerPreview,
} satisfies Meta<typeof WheelPickerPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

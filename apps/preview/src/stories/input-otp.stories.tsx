import type { Meta, StoryObj } from '@storybook/react-native'

import { InputOTPPreview } from '@/pages/input-otp-preview'

const meta = {
  title: 'Input OTP',
  component: InputOTPPreview,
} satisfies Meta<typeof InputOTPPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}

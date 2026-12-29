import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import { InputOTPExamples } from '@/examples/fields/input-otp-examples'

const meta = {
  title: 'Input OTP',
  component: InputOTPExamples,
} satisfies Meta<typeof InputOTPExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function typeTheFirstDigit({ canvas, userEvent }: PlayStep) {
  const fields = canvas.getAllByRole('textbox')
  const field = fields[0]
  const typedDigit = '4'

  const isFieldMissing = field == null

  if (isFieldMissing) {
    throw new Error('The code field is missing')
  }

  await userEvent.click(field)
  await userEvent.type(field, typedDigit)

  const digits = canvas.getAllByText(typedDigit)

  await expect(digits).toHaveLength(1)
  await expect(field).toHaveFocus()
}

export const Default: Story = {
  play: typeTheFirstDigit,
}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}

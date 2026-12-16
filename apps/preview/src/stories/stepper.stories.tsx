import type { Meta, StoryObj } from '@storybook/react-native'

import { StepperPreview } from '@/pages/stepper-preview'

const meta = {
  title: 'Stepper',
  component: StepperPreview,
} satisfies Meta<typeof StepperPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

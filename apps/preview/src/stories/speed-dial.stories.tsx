import type { Meta, StoryObj } from '@storybook/react-native'

import { SpeedDialPreview } from '@/pages/speed-dial-preview'

const meta = {
  title: 'Speed dial',
  component: SpeedDialPreview,
} satisfies Meta<typeof SpeedDialPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

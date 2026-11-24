import type { Meta, StoryObj } from '@storybook/react-native'

import { DirectionPreview } from '@/pages/direction-preview'

const meta = {
  title: 'Direction',
  component: DirectionPreview,
} satisfies Meta<typeof DirectionPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

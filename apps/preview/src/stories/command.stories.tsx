import type { Meta, StoryObj } from '@storybook/react-native'

import { CommandPreview } from '@/pages/command-preview'

const meta = {
  title: 'Command',
  component: CommandPreview,
} satisfies Meta<typeof CommandPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Palette: Story = {}

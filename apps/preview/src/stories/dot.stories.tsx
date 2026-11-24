import type { Meta, StoryObj } from '@storybook/react-native'

import { DotPreview } from '@/pages/dot-preview'

const meta = {
  title: 'Dot',
  component: DotPreview,
} satisfies Meta<typeof DotPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

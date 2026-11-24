import type { Meta, StoryObj } from '@storybook/react-native'

import { FlagPreview } from '@/pages/flag-preview'

const meta = {
  title: 'Flag',
  component: FlagPreview,
} satisfies Meta<typeof FlagPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Sizes: Story = {}

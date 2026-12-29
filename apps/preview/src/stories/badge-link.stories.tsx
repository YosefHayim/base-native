import type { Meta, StoryObj } from '@storybook/react-native'

import { BadgeLinkPreview } from '@/pages/badge-link-preview'

const meta = {
  title: 'Badge link',
  component: BadgeLinkPreview,
} satisfies Meta<typeof BadgeLinkPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

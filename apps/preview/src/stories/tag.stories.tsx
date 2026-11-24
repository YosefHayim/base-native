import type { Meta, StoryObj } from '@storybook/react-native'

import { TagPreview } from '@/pages/tag-preview'

const meta = {
  title: 'Tag',
  component: TagPreview,
} satisfies Meta<typeof TagPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

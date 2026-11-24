import type { Meta, StoryObj } from '@storybook/react-native'

import { FileIconPreview } from '@/pages/file-icon-preview'

const meta = {
  title: 'File icon',
  component: FileIconPreview,
} satisfies Meta<typeof FileIconPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Sizes: Story = {}

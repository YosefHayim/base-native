import type { Meta, StoryObj } from '@storybook/react-native'

import { ImageViewerPreview } from '@/pages/image-viewer-preview'

const meta = {
  title: 'Image viewer',
  component: ImageViewerPreview,
} satisfies Meta<typeof ImageViewerPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

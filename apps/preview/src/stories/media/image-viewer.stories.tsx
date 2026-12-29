import type { Meta, StoryObj } from '@storybook/react-native'

import { ImageViewerExamples } from '@/examples/media/image-viewer-examples'

const meta = {
  title: 'Image viewer',
  component: ImageViewerExamples,
} satisfies Meta<typeof ImageViewerExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

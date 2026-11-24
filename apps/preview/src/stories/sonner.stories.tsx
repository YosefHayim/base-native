import type { Meta, StoryObj } from '@storybook/react-native'
import type { ToastPosition } from 'base-native/sonner'

import { SonnerPreview } from '@/pages/sonner-preview'

interface SonnerStoryProps {
  position: ToastPosition
}

function SonnerStory({ position }: SonnerStoryProps) {
  return <SonnerPreview position={position} />
}

const meta = {
  title: 'Sonner',
  component: SonnerStory,
  args: {
    position: 'bottom-right',
  },
} satisfies Meta<typeof SonnerStory>

export default meta

type Story = StoryObj<typeof meta>

export const BottomRight: Story = {}

export const BottomCenter: Story = {
  args: {
    position: 'bottom-center',
  },
}

export const BottomLeft: Story = {
  args: {
    position: 'bottom-left',
  },
}

export const TopRight: Story = {
  args: {
    position: 'top-right',
  },
}

export const TopCenter: Story = {
  args: {
    position: 'top-center',
  },
}

export const TopLeft: Story = {
  args: {
    position: 'top-left',
  },
}

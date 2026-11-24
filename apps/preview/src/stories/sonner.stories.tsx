import type { Meta, StoryObj } from '@storybook/react-native'
import type { ToastPosition } from 'base-native/sonner'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/sonner.json'
import { SonnerActionPreview, SonnerPreview } from '@/pages/sonner-preview'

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

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressTheAction({ userEvent }: PlayStep) {
  async function showTheAction() {
    const actionButton = screen.getByRole('button', { name: copy.actionLabel })

    await expect(actionButton).toBeVisible()
  }

  await waitFor(showTheAction)

  const actionButton = screen.getByRole('button', { name: copy.actionLabel })

  await userEvent.click(actionButton)

  async function showTheConfirmation() {
    const confirmation = screen.getByText(copy.confirmedLine)

    await expect(confirmation).toBeVisible()
  }

  await waitFor(showTheConfirmation)
}

function SonnerWithActionStory() {
  return <SonnerActionPreview />
}

export const SonnerWithAction: Story = {
  render: SonnerWithActionStory,
  play: pressTheAction,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { CardHeader } from 'base-native/card-header'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/card-header.json'

const menuActions = [
  { id: 'share', label: copy.share },
  { id: 'duplicate', label: copy.duplicate },
  { id: 'archive', label: copy.archive },
]

const studyPicture = {
  fallbackLetters: copy.fallbackLetters,
  imageAddress: copy.imageAddress,
  imageLabel: copy.imageLabel,
}

function showCardHeader(picture: typeof studyPicture | null) {
  return (
    <CardHeader
      badgeLabel={copy.badge}
      menuActions={menuActions}
      overflowLabel={copy.overflow}
      picture={picture}
      primaryLabel={copy.primary}
      secondaryLabel={copy.secondary}
      description={copy.supporting}
      title={copy.cardTitle}
    />
  )
}

function CardHeaderWithBadge() {
  return showCardHeader(null)
}

function CardHeaderWithAvatar() {
  return showCardHeader(studyPicture)
}

const meta = {
  title: 'Card header',
  component: CardHeaderWithBadge,
} satisfies Meta<typeof CardHeaderWithBadge>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openOverflow({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: copy.overflow })

  await userEvent.click(trigger)

  await waitFor(async function showShareLink() {
    const shareLink = screen.getByRole('menuitem', { name: copy.share })

    await expect(shareLink).toBeVisible()
  })
}

export const WithBadge: Story = {
  play: openOverflow,
}

export const WithAvatar: Story = {
  render: CardHeaderWithAvatar,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { RatingBadge } from 'base-native/rating-badge'
import { expect } from 'storybook/test'

import copy from '@/copy/rating.json'

const fullStars = 5

function RatingBadgeStory() {
  return (
    <RatingBadge
      subtitle={copy.badgeSubtitle}
      title={copy.badgeTitle}
      value={fullStars}
    />
  )
}

const meta = {
  title: 'Rating badge',
  component: RatingBadgeStory,
} satisfies Meta<typeof RatingBadgeStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheBadge({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.badgeTitle)).toBeVisible()
  await expect(canvas.getByText(copy.badgeSubtitle)).toBeVisible()
}

export const Gold: Story = {
  play: showTheBadge,
}

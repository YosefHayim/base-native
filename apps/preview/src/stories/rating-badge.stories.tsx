import type { Meta, StoryObj } from '@storybook/react-native'
import { RatingBadge } from 'base-native/rating-badge'

import copy from '@/copy/rating.json'

const fullStars = 5

function RatingBadgeStory() {
  return (
    <RatingBadge
      description={copy.badgeSubtitle}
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

export const Gold: Story = {}

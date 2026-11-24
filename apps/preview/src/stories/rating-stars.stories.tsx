import type { Meta, StoryObj } from '@storybook/react-native'
import { RatingStars } from 'base-native/rating-stars'

const partialStars = 3.5

function RatingStarsStory() {
  return <RatingStars value={partialStars} />
}

const meta = {
  title: 'Rating stars',
  component: RatingStarsStory,
} satisfies Meta<typeof RatingStarsStory>

export default meta

type Story = StoryObj<typeof meta>

export const Partial: Story = {}

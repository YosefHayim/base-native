import type { Meta, StoryObj } from '@storybook/react-native'
import { RatingStars } from 'base-native/rating-stars'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/rating.json'

const partialStars = 3.5

const looks = StyleSheet.create({
  stack: {
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

function RatingStarsStory() {
  return (
    <View style={looks.stack}>
      <RatingStars value={partialStars} />
      <Text style={looks.caption}>{copy.partial}</Text>
    </View>
  )
}

const meta = {
  title: 'Rating stars',
  component: RatingStarsStory,
} satisfies Meta<typeof RatingStarsStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showThePartialRating({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.partial)).toBeVisible()
}

export const Partial: Story = {
  play: showThePartialRating,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { View } from 'react-native'
import { expect } from 'storybook/test'
import { DesignProvider } from 'touchmade/design-provider'
import { createLanguage } from 'touchmade/language'
import { RatingBadge } from 'touchmade/rating-badge'
import { RatingStars } from 'touchmade/rating-stars'

import copy from '@/copy/rating.json'

// The badge follows the stars that are given above it.
function RatedShop() {
  const [rating, setRating] = useState(3)

  return (
    <View>
      <RatingStars
        label={copy.showcaseQuestion}
        onValueChange={setRating}
        size="xl"
        step={0.5}
        value={rating}
      />
      <RatingBadge
        description={copy.badgeSubtitle}
        title={copy.badgeTitle}
        value={rating}
      />
    </View>
  )
}

function GermanShop() {
  return (
    <DesignProvider language={german}>
      <RatingBadge
        description="1.940 Bewertungen"
        title="Laufladen am Hang"
        value={4.8}
      />
    </DesignProvider>
  )
}

const german = createLanguage({
  locale: 'de-DE',
  words: {
    ratingBadge: {
      ratingOfFive(rating) {
        return `${rating} von 5`
      },
    },
  },
})

const meta = {
  title: 'Rating badge',
  component: RatedShop,
} satisfies Meta<typeof RatedShop>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function rateHigher({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByRole('img', { name: '3.0 of 5' })).toBeVisible()

  canvas.getByRole('slider', { name: copy.showcaseQuestion }).focus()
  await userEvent.keyboard('{ArrowUp}')

  await canvas.findByRole('img', { name: '3.5 of 5' })
}

async function readsGermanNumber({ canvas }: PlayStep) {
  await expect(canvas.getByRole('img', { name: '4,8 von 5' })).toBeVisible()
}

export const FollowsTheRating: Story = { play: rateHigher }

export const InGerman: Story = { render: GermanShop, play: readsGermanNumber }

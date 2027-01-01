import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/marquee.json'
import { MarqueeShowcase } from '@/examples/motion/marquee-showcase'

const meta = {
  title: 'Marquee',
  component: MarqueeShowcase,
} satisfies Meta<typeof MarqueeShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function findEachReviewOnce({ canvas }: PlayStep) {
  const reviews = canvas.getAllByRole('button')

  await expect(reviews).toHaveLength(copy.showcaseReviews.length)
}

async function reachEachReviewOnce({ canvas, userEvent }: PlayStep) {
  const reviews = canvas.getAllByRole('button')

  for (const review of reviews) {
    await userEvent.tab()
    await expect(review).toHaveFocus()
  }

  await userEvent.tab()
  await expect(document.body).toHaveFocus()
}

async function openReview({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', {
      name: 'Came for coffee, stayed for lunch. Tom Whitfield',
    }),
  )

  await expect(canvas.getByText('Tom Whitfield, 2 March 2027')).toBeVisible()
}

export const ReadOnce: Story = {
  play: findEachReviewOnce,
}

export const ReachedByKeyboard: Story = {
  play: reachEachReviewOnce,
}

export const ReviewOpened: Story = {
  play: openReview,
}

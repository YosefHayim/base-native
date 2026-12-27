import type { Meta, StoryObj } from '@storybook/react-native'
import { DirectionProvider } from 'base-native/direction'
import { RatingStars } from 'base-native/rating-stars'
import { useState } from 'react'
import { expect } from 'storybook/test'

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
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function GivenStars() {
  const [rating, setRating] = useState(0)

  return (
    <RatingStars
      entrance="none"
      label="How did yours fit?"
      onValueChange={setRating}
      size="xl"
      step={0.5}
      value={rating}
    />
  )
}

function GivenStarsFromTheRight() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <GivenStars />
    </DirectionProvider>
  )
}

function findStars({ canvas }: PlayStep) {
  return canvas.getByRole('slider', { name: 'How did yours fit?' })
}

// Places on the row of stars, as a share of its width.
function placeAt(stars: HTMLElement, share: number) {
  const { left, top, width, height } = stars.getBoundingClientRect()

  const across = left + width * share
  const down = top + height / 2

  return {
    target: stars,
    coords: { clientX: across, pageX: across, clientY: down, pageY: down },
  }
}

async function tapAndTakeBack(step: PlayStep) {
  const { userEvent } = step
  const stars = findStars(step)
  const thirdStar = placeAt(stars, 0.56)

  await userEvent.pointer([{ ...thirdStar, keys: '[MouseLeft]' }])
  await expect(stars).toHaveAttribute('aria-valuenow', '3')
  await expect(stars).toHaveAttribute('aria-valuetext', '3 of 5 stars')

  await userEvent.pointer([{ ...thirdStar, keys: '[MouseLeft]' }])
  await expect(stars).toHaveAttribute('aria-valuenow', '0')
}

async function slideOverThem(step: PlayStep) {
  const { userEvent } = step
  const stars = findStars(step)

  await userEvent.pointer([
    { ...placeAt(stars, 0.05), keys: '[MouseLeft>]' },
    placeAt(stars, 0.4),
    placeAt(stars, 0.98),
  ])
  await expect(stars).toHaveAttribute('aria-valuenow', '0')

  await userEvent.pointer([{ ...placeAt(stars, 0.98), keys: '[/MouseLeft]' }])
  await expect(stars).toHaveAttribute('aria-valuenow', '5')
}

async function useTheKeys(step: PlayStep) {
  const { userEvent } = step
  const stars = findStars(step)

  await userEvent.tab()
  await userEvent.keyboard('4{ArrowRight}')
  await expect(stars).toHaveAttribute('aria-valuenow', '4.5')

  await userEvent.keyboard('{Home}')
  await expect(stars).toHaveAttribute('aria-valuenow', '0')
}

async function tapTheFirstOnTheRight(step: PlayStep) {
  const { userEvent } = step
  const stars = findStars(step)

  await userEvent.pointer([{ ...placeAt(stars, 0.98), keys: '[MouseLeft]' }])
  await expect(stars).toHaveAttribute('aria-valuenow', '0.5')
}

export const Partial: Story = {}

export const ATapGivesStarsAndTakesThemBack: Story = {
  play: tapAndTakeBack,
  render: GivenStars,
}

export const SlidingCountsWhenTheFingerLetsGo: Story = {
  play: slideOverThem,
  render: GivenStars,
}

export const KeysGiveStars: Story = { play: useTheKeys, render: GivenStars }

export const FromRightToLeftTheFirstIsOnTheRight: Story = {
  play: tapTheFirstOnTheRight,
  render: GivenStarsFromTheRight,
}

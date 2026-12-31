import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { expect } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { RatingStars } from 'touchmade/rating-stars'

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
    coords: {
      clientX: across,
      offsetX: width * share,
      pageX: across,
      clientY: down,
      pageY: down,
    },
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

function readStarPaint(stars: HTMLElement) {
  const firstStar = stars.querySelector('path')

  return {
    fill: firstStar?.getAttribute('fill'),
    edge: firstStar?.getAttribute('stroke'),
  }
}

const YELLOW_GOLD = '#ffc61a'

export const StarsAreGoldAlsoUnderTheMouse: Story = {
  render: GivenStars,
  async play(step) {
    const stars = findStars(step)
    const empty = readStarPaint(stars)

    await step.userEvent.pointer([placeAt(stars, 0.56)])

    const gold = readStarPaint(stars)

    await expect(gold.fill).toBe(YELLOW_GOLD)
    await expect(empty.fill).not.toBe(YELLOW_GOLD)
    // Gold alone can't be seen well on white, so it needs its edge.
    await expect(empty.edge).toBe('none')
    await expect(gold.edge).not.toBe('none')
    await expect(stars).toHaveAttribute('aria-valuenow', '0')

    await step.userEvent.pointer([
      { ...placeAt(stars, 0.56), keys: '[MouseLeft]' },
    ])
    await expect(readStarPaint(stars)).toEqual(gold)
  },
}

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

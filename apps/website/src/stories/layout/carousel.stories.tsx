import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/carousel.json'
import { CarouselExample } from '@/examples/layout/carousel-examples'
import { CarouselShowcase } from '@/examples/layout/carousel-showcase'
import { waitForFirstLayout } from '@/stories/steps/wait'

const meta = {
  title: 'Carousel',
  component: CarouselExample,
  args: {
    caption: copy.horizontal,
    orientation: 'horizontal',
  },
} satisfies Meta<typeof CarouselExample>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheNextSlide({ canvas, userEvent }: PlayStep) {
  const currentSlide = canvas.getByLabelText(
    `${copy.currentSlide}, ${copy.showingFirst}`,
  )

  await expect(currentSlide).toHaveTextContent(copy.showingFirst)

  const nextSlide = canvas.getByRole('button', { name: copy.next })

  await userEvent.click(nextSlide)

  await expect(currentSlide).toHaveTextContent(copy.showingSecond)
}

export const Horizontal: Story = {}

export const Vertical: Story = {
  args: {
    caption: copy.vertical,
    orientation: 'vertical',
  },
}

export const Dots: Story = {
  args: {
    caption: copy.dots,
    orientation: 'horizontal',
    showsDots: true,
  },
  play: showTheNextSlide,
}

function readStepFrame(canvas: PlayStep['canvas'], line: string) {
  const card = canvas.getByText(line).parentElement

  if (card == null) {
    throw new Error(`The card of "${line}" is missing`)
  }

  return card.getBoundingClientRect()
}

export const SlidesDoNotTouchAndStillFillTheirPlace: Story = {
  render: CarouselShowcase,
  async play({ canvas, userEvent }) {
    await waitForFirstLayout()

    const [mix, rest] = copy.showcaseSteps

    if (mix == null || rest == null) {
      throw new Error('The showcase needs two steps')
    }

    const firstCard = readStepFrame(canvas, mix.line)
    const secondCard = readStepFrame(canvas, rest.line)
    // The title above is as wide as the place for a slide.
    const title = canvas.getByText(copy.showcaseTitle)
    const titleFrame = title.getBoundingClientRect()

    await expect(firstCard.width).toBeCloseTo(titleFrame.width, 0)
    await expect(secondCard.left - firstCard.right).toBeGreaterThanOrEqual(12)

    await userEvent.click(canvas.getByRole('button', { name: copy.next }))
    await waitFor(function theNextCardStandsWhereTheFirstWas() {
      const openCard = readStepFrame(canvas, rest.line)

      expect(openCard.left).toBeCloseTo(firstCard.left, 0)
    })
  },
}

export const Peek: Story = {
  args: {
    caption: copy.peek,
    orientation: 'horizontal',
    visibleCount: 2,
  },
}

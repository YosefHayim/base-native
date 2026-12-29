import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/carousel.json'
import { CarouselExample } from '@/examples/layout/carousel-examples'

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

export const Peek: Story = {
  args: {
    caption: copy.peek,
    orientation: 'horizontal',
    visibleCount: 2,
  },
}

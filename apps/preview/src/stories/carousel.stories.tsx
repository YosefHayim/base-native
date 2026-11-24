import type { Meta, StoryObj } from '@storybook/react-native'

import copy from '@/copy/carousel.json'
import { CarouselSample } from '@/pages/carousel-preview'

const meta = {
  title: 'Carousel',
  component: CarouselSample,
  args: {
    caption: copy.horizontal,
    orientation: 'horizontal',
  },
} satisfies Meta<typeof CarouselSample>

export default meta

type Story = StoryObj<typeof meta>

export const Horizontal: Story = {}

export const Vertical: Story = {
  args: {
    caption: copy.vertical,
    orientation: 'vertical',
  },
}

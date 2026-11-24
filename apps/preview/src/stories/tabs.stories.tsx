import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/tabs.json'
import { TabsSample } from '@/pages/tabs-preview'

const meta = {
  title: 'Tabs',
  component: TabsSample,
  args: {
    caption: copy.defaultLook,
    orientation: 'horizontal',
    variant: 'default',
  },
} satisfies Meta<typeof TabsSample>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showThePasswordPanel({ canvas, userEvent }: PlayStep) {
  const passwordTab = canvas.getByRole('tab', { name: copy.password })

  await userEvent.click(passwordTab)

  await expect(canvas.getByText(copy.passwordPanel)).toBeVisible()
}

export const Default: Story = {
  play: showThePasswordPanel,
}

export const Line: Story = {
  args: {
    caption: copy.lineLook,
    variant: 'line',
  },
}

export const BrandHorizontal: Story = {
  args: {
    caption: copy.brandHorizontal,
    orientation: 'horizontal',
    variant: 'brand',
  },
}

export const GrayHorizontal: Story = {
  args: {
    caption: copy.grayHorizontal,
    orientation: 'horizontal',
    variant: 'gray',
  },
}

export const BorderHorizontal: Story = {
  args: {
    caption: copy.borderHorizontal,
    orientation: 'horizontal',
    variant: 'border',
  },
}

export const MinimalHorizontal: Story = {
  args: {
    caption: copy.minimalHorizontal,
    orientation: 'horizontal',
    variant: 'minimal',
  },
}

export const Underline: Story = {
  args: {
    caption: copy.underlineLook,
    orientation: 'horizontal',
    variant: 'underline',
  },
}

export const BrandVertical: Story = {
  args: {
    caption: copy.brandVertical,
    orientation: 'vertical',
    variant: 'brand',
  },
  play: showThePasswordPanel,
}

export const GrayVertical: Story = {
  args: {
    caption: copy.grayVertical,
    orientation: 'vertical',
    variant: 'gray',
  },
}

export const BorderVertical: Story = {
  args: {
    caption: copy.borderVertical,
    orientation: 'vertical',
    variant: 'border',
  },
}

export const MinimalVertical: Story = {
  args: {
    caption: copy.minimalVertical,
    orientation: 'vertical',
    variant: 'minimal',
  },
}

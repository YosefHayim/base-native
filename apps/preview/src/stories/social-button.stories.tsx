import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/social-button.json'
import { SocialButtonPreview } from '@/pages/social-button-preview'

const meta = {
  title: 'Social button',
  component: SocialButtonPreview,
} satisfies Meta<typeof SocialButtonPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheBrands({ canvas }: PlayStep) {
  const googleButtons = canvas.getAllByRole('button', { name: copy.google })

  await expect(canvas.getByText(copy.tonesTitle)).toBeVisible()
  await expect(googleButtons).toHaveLength(3)
}

export const Brands: Story = {
  play: showTheBrands,
}

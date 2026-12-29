import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/glass.json'
import { GlassShowcase } from '@/examples/layout/glass-showcase'

const meta = {
  title: 'Glass',
  component: GlassShowcase,
} satisfies Meta<typeof GlassShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressThroughTheLight({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText(copy.showcaseTitle)).toBeVisible()

  const saved = canvas.getByRole('tab', { name: 'Saved' })

  await userEvent.click(saved)
  await expect(saved).toHaveAttribute('aria-selected', 'true')
}

export const LightNeverBlocksAPress: Story = {
  play: pressThroughTheLight,
}

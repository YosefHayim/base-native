import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/moving-background.json'
import { MovingBackgroundShowcase } from '@/examples/motion/moving-background-showcase'

const meta = {
  title: 'Moving background',
  component: MovingBackgroundShowcase,
} satisfies Meta<typeof MovingBackgroundShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressInFrontOfTheLight({
  canvas,
  canvasElement,
  userEvent,
}: PlayStep) {
  await waitFor(async function lightIsDrawn() {
    await expect(canvasElement.querySelectorAll('svg')).toHaveLength(3)
  })

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcasePause }),
  )

  await expect(canvas.getByText(copy.showcaseLine)).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: copy.showcaseBegin }),
  ).toBeVisible()
}

export const LightNeverBlocksAPress: Story = {
  play: pressInFrontOfTheLight,
}

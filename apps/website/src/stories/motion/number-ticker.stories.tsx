import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import { NumberTickerShowcase } from '@/examples/motion/number-ticker-showcase'

const meta = {
  title: 'Number ticker',
  component: NumberTickerShowcase,
} satisfies Meta<typeof NumberTickerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function giveTwice({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: '$950' }))
  await userEvent.click(canvas.getByRole('button', { name: '$25' }))

  await expect(canvas.getByText('$49,225')).toBeVisible()
  await expect(canvas.getByText('400')).toBeVisible()
}

async function startOver({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: '$100' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Start over' }))

  await expect(canvas.getByText('$48,250')).toBeVisible()
}

export const Giving: Story = {
  play: giveTwice,
}

export const StartingOver: Story = {
  play: startOver,
}

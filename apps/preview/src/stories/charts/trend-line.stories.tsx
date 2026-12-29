import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/trend-line.json'
import { TrendLineShowcase } from '@/examples/charts/trend-line-showcase'

const meta = {
  title: 'Trend line',
  component: TrendLineShowcase,
} satisfies Meta<typeof TrendLineShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function closeTheWeek({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.getByRole('img', { name: 'Orders, up 4.9%' }),
  ).toBeVisible()

  const closeDay = canvas.getByRole('button', { name: copy.showcaseAdd })

  await userEvent.click(closeDay)
  await userEvent.click(closeDay)
  await userEvent.click(closeDay)

  await expect(
    canvas.getByRole('img', { name: 'Orders, up 38.0%' }),
  ).toBeVisible()
  await expect(
    canvas.getByRole('img', { name: 'Leftovers, down 46.2%' }),
  ).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseRestart }),
  )
  await expect(
    canvas.getByRole('button', { name: copy.showcaseAdd }),
  ).toBeVisible()
}

export const AWeekAtTheBakery: Story = {
  play: closeTheWeek,
}

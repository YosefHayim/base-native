import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/plan-comparison.json'
import { PlanComparisonShowcase } from '@/examples/shop/plan-comparison-showcase'

const meta = {
  title: 'Plan comparison',
  component: PlanComparisonShowcase,
} satisfies Meta<typeof PlanComparisonShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function choosePlan({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Studio, €19, a person' }),
  )

  await expect(
    canvas.getByRole('button', { name: `${copy.showcaseContinue} Studio` }),
  ).toBeVisible()
}

async function hideSameRows({ canvas, userEvent }: PlayStep) {
  const sameRow = { name: 'Works offline, Team: Included' }

  async function expectRowThere() {
    await expect(canvas.getByRole('img', sameRow)).toBeVisible()
  }

  await waitFor(expectRowThere)
  await userEvent.click(canvas.getByText('Only differences'))

  async function expectRowGone() {
    await expect(canvas.queryByRole('img', sameRow)).toBeNull()
  }

  await waitFor(expectRowGone)
  await expect(
    canvas.getByRole('img', { name: 'Storage, Team: 100 GB' }),
  ).toBeVisible()
}

export const ChoosingAPlan: Story = {
  play: choosePlan,
}

export const OnlyDifferences: Story = {
  play: hideSameRows,
}

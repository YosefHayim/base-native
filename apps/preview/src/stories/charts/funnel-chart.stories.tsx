import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/funnel-chart.json'
import { FunnelChartShowcase } from '@/examples/charts/funnel-chart-showcase'

const meta = {
  title: 'Funnel chart',
  component: FunnelChartShowcase,
} satisfies Meta<typeof FunnelChartShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function readSteps({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('Biggest drop')).toBeVisible()
  await expect(canvas.getByText('2,314')).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', {
      name: `Address, 5,136, 61% ${copy.ofBeforeWords}`,
    }),
  )

  await expect(await canvas.findByText('3,284')).toBeVisible()
}

async function compareDevices({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText('Computer'))

  await expect(await canvas.findByText('1,793')).toBeVisible()
}

export const LookingForTheDrop: Story = {
  play: readSteps,
}

export const OtherDevice: Story = {
  play: compareDevices,
}

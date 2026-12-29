import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { ScatterChart } from 'touchmade/scatter-chart'

import copy from '@/copy/scatter-chart.json'
import { ScatterChartExamples } from '@/examples/charts/scatter-chart-examples'
import { ScatterChartShowcase } from '@/examples/charts/scatter-chart-showcase'

const meta = {
  title: 'Scatter chart',
  component: ScatterChartExamples,
} satisfies Meta<typeof ScatterChartExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function ShowcaseStory() {
  return <ScatterChartShowcase />
}

function NoPointsStory() {
  return (
    <ScatterChart
      acrossLabel={copy.acrossLabel}
      entrance="none"
      groups={[]}
      label={copy.sampleLabel}
      upLabel={copy.upLabel}
    />
  )
}

// From the smallest flat of all districts to the smallest one of the old town.
async function readOneDistrict({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider', { name: copy.sampleLabel })

  chart.focus()
  await userEvent.keyboard('{Home}')
  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    'Dock Road 4, Harbour, Size in m² 31, Rent per month €1,050',
  )
  // The card with the numbers fades in.
  await waitFor(async function waitForCard() {
    await expect(canvas.getByText('Dock Road 4')).toBeVisible()
  })

  const oldTown = canvas.getByRole('button', { name: 'Old town' })

  await userEvent.click(oldTown)
  await expect(oldTown).toHaveAttribute('aria-pressed', 'true')
  await expect(chart).toHaveAttribute('aria-valuemax', '7')

  chart.focus()
  await userEvent.keyboard('{Home}')
  await waitFor(async function waitForNextCard() {
    await expect(canvas.getByText('Bell Lane 3')).toBeVisible()
  })

  await userEvent.click(oldTown)
  await expect(chart).toHaveAttribute('aria-valuemax', '21')
}

async function readEmptyChart({ canvas }: PlayStep) {
  await expect(canvas.getByText('No points yet')).toBeVisible()
}

export const Examples: Story = {}

export const ReadOneDistrict: Story = {
  render: ShowcaseStory,
  play: readOneDistrict,
}

export const NoPoints: Story = {
  render: NoPointsStory,
  play: readEmptyChart,
}

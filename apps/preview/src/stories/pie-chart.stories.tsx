import type { Meta, StoryObj } from '@storybook/react-native'
import {
  PieChart,
  type PieChartLayout,
  type PieSlice,
} from 'base-native/pie-chart'
import { expect } from 'storybook/test'

import copy from '@/copy/pie-chart.json'

const designHours = 42
const researchHours = 28
const buildHours = 18
const launchHours = 12

const sampleSlices: readonly PieSlice[] = [
  { amount: designHours, name: copy.designName },
  { amount: researchHours, name: copy.researchName },
  { amount: buildHours, name: copy.buildName },
  { amount: launchHours, name: copy.launchName },
]

interface PieStoryProps {
  layout: PieChartLayout
}

function PieStory({ layout }: PieStoryProps) {
  return <PieChart layout={layout} slices={sampleSlices} />
}

const meta = {
  title: 'Pie chart',
  component: PieStory,
} satisfies Meta<typeof PieStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheLegend({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.designName)).toBeVisible()
  await expect(canvas.getByText(copy.researchName)).toBeVisible()
}

export const Pie: Story = {
  args: {
    layout: 'pie',
  },
}

export const Donut: Story = {
  args: {
    layout: 'donut',
  },
}

export const WithLegend: Story = {
  args: {
    layout: 'legend',
  },
  play: showTheLegend,
}

export const Labeled: Story = {
  args: {
    layout: 'labeled',
  },
}

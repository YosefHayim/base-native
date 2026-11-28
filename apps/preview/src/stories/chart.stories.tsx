import type { Meta, StoryObj } from '@storybook/react-native'
import {
  ChartBars,
  ChartLine,
  type ChartReading,
  type ChartSeries,
} from 'base-native/chart'
import { expect } from 'storybook/test'

import copy from '@/copy/chart.json'
import { ChartPressedBars } from '@/pages/chart-preview'

const visitReadings = [
  { label: copy.jan, amount: copy.visitJanuary },
  { label: copy.feb, amount: copy.visitFebruary },
  { label: copy.mar, amount: copy.visitMarch },
  { label: copy.apr, amount: copy.visitApril },
  { label: copy.may, amount: copy.visitMay },
  { label: copy.jun, amount: copy.visitJune },
] satisfies readonly ChartReading[]

const signupReadings = [
  { label: copy.jan, amount: copy.signupJanuary },
  { label: copy.feb, amount: copy.signupFebruary },
  { label: copy.mar, amount: copy.signupMarch },
  { label: copy.apr, amount: copy.signupApril },
  { label: copy.may, amount: copy.signupMay },
  { label: copy.jun, amount: copy.signupJune },
] satisfies readonly ChartReading[]

const visits = {
  name: copy.visits,
  readings: visitReadings,
} satisfies ChartSeries

const signups = {
  name: copy.signups,
  readings: signupReadings,
} satisfies ChartSeries

const oneSeries = [visits]
const twoSeries = [visits, signups]

function BarsStory() {
  return <ChartPressedBars />
}

function LineStory() {
  return <ChartLine series={oneSeries} />
}

function LineTwoStory() {
  return <ChartLine series={twoSeries} />
}

function BarsGroupedStory() {
  return <ChartBars series={twoSeries} />
}

function BarsHorizontalStory() {
  return <ChartBars axis="horizontal" series={oneSeries} />
}

const meta = {
  title: 'Chart',
  component: BarsStory,
} satisfies Meta<typeof BarsStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressTheFirstBar({ canvas, userEvent }: PlayStep) {
  const bar = canvas.getByRole('button', { name: copy.january })

  await expect(canvas.getByText(copy.january)).toBeVisible()

  await userEvent.click(bar)

  await expect(canvas.getAllByText(copy.january)).toHaveLength(2)
}

export const Bars: Story = {
  play: pressTheFirstBar,
}

export const Line: Story = {
  render: LineStory,
}

export const LineTwo: Story = {
  render: LineTwoStory,
}

export const BarsGrouped: Story = {
  render: BarsGroupedStory,
}

export const BarsHorizontal: Story = {
  render: BarsHorizontalStory,
}

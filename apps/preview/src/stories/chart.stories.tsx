import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Chart,
  ChartBars,
  ChartLine,
  type ChartReading,
  type ChartSeries,
} from 'base-native/chart'
import { expect, fireEvent, waitFor } from 'storybook/test'

import copy from '@/copy/chart.json'
import { ChartPressedBars } from '@/pages/chart-preview'
import { ChartShowcase } from '@/pages/chart-showcase'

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

function StackedStory() {
  return <Chart series={twoSeries} type="stacked" />
}

function ShowcaseStory() {
  return <ChartShowcase />
}

async function changeTypeQuickly({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider')

  await waitFor(function checkDrawn() {
    expect(countDrawn(chart, 'circle')).toBe(8)
  })

  await userEvent.click(canvas.getByRole('tab', { name: copy.showcaseBars }))
  await userEvent.click(canvas.getByRole('tab', { name: copy.showcaseSteps }))
  await userEvent.click(canvas.getByRole('tab', { name: copy.showcaseStacked }))

  await waitFor(function checkOnlyBarsAreLeft() {
    expect(countDrawn(chart, 'rect')).toBe(8)
    expect(countDrawn(chart, 'path')).toBe(0)
    expect(countDrawn(chart, 'circle')).toBe(0)
    expect(canvas.getByText('600')).toBeVisible()
    expect(canvas.queryByText('400')).toBeNull()
  })
}

async function changeMonth({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider')

  await userEvent.click(canvas.getByRole('tab', { name: copy.showcaseMay }))

  await waitFor(function checkOnlyMayIsLeft() {
    expect(canvas.getByText('29 May')).toBeVisible()
    expect(canvas.queryByText('6 Mar')).toBeNull()
    expect(chart.querySelectorAll('svg')).toHaveLength(1)
    expect(countDrawn(chart, 'circle')).toBe(10)
  })
}

function countDrawn(chart: HTMLElement, shapeName: string) {
  return chart.querySelectorAll(shapeName).length
}

async function readByArrowKeys({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider')

  chart.focus()
  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    'Jun: Visits 120, Signups 58',
  )

  await userEvent.keyboard('{ArrowLeft}')
  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    'May: Visits 74, Signups 33',
  )

  await userEvent.keyboard('{Home}')
  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    'Jan: Visits 42, Signups 16',
  )
}

async function readByPointing({ canvas }: PlayStep) {
  const chart = canvas.getByRole('slider')

  await waitFor(function checkMeasured() {
    expect(chart.querySelector('svg')).toBeVisible()
  })

  const drawing = chart.querySelector('svg')

  if (drawing == null) {
    throw new Error('The chart has no drawing.')
  }

  const place = drawing.getBoundingClientRect()
  const pointedAt = {
    clientX: place.left + place.width * 0.58,
    clientY: place.top + 40,
    bubbles: true,
  }
  const pointed = document.elementFromPoint(
    pointedAt.clientX,
    pointedAt.clientY,
  )

  if (pointed == null) {
    throw new Error('Nothing can be pointed at.')
  }

  await fireEvent.pointerMove(pointed, pointedAt)

  await waitFor(function checkReading() {
    expect(canvas.getByText('90')).toBeVisible()
    expect(chart).toHaveAttribute(
      'aria-valuetext',
      'Apr: Visits 90, Signups 40',
    )
  })
}

export const Bars: Story = {}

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

export const TypeChangesQuickly: Story = {
  render: ShowcaseStory,
  play: changeTypeQuickly,
}

export const AnotherMonth: Story = {
  render: ShowcaseStory,
  play: changeMonth,
}

export const ReadByArrowKeys: Story = {
  render: StackedStory,
  play: readByArrowKeys,
}

export const ReadByPointing: Story = {
  render: LineTwoStory,
  play: readByPointing,
}

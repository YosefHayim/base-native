import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, fireEvent, spyOn, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import {
  Chart,
  ChartBars,
  ChartLine,
  type ChartReading,
  type ChartSeries,
} from 'touchmade/chart'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/chart.json'
import { ChartPressedBars } from '@/examples/charts/chart-examples'
import { ChartShowcase } from '@/examples/charts/chart-showcase'

import { holdMovements } from '@/stories/steps/held-movements'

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

function LateChartStory() {
  const [series, setSeries] = useState<ChartSeries[]>([])

  function showChart() {
    setSeries([visits])
  }

  function showFewerMonths() {
    setSeries([{ ...visits, readings: visitReadings.slice(0, 3) }])
  }

  return (
    <View>
      <Chart entrance="none" series={series} />
      <Button entrance="none" label="Show the chart" onPress={showChart} />
      <Button entrance="none" label="Fewer months" onPress={showFewerMonths} />
    </View>
  )
}

// The kit has four series colors, so the fifth series repeats the first one.
const fiveSeries = ['North', 'South', 'East', 'West', 'Online'].map(
  function describeShop(name) {
    return { name, readings: visitReadings }
  },
)

function FiveShopsStory() {
  const [type, setType] = useState<'line' | 'steps' | 'bars'>('line')

  function showSteps() {
    setType('steps')
  }

  function showBars() {
    setType('bars')
  }

  return (
    <View>
      <Chart entrance="none" series={fiveSeries} type={type} />
      <Button entrance="none" label="Steps" onPress={showSteps} />
      <Button entrance="none" label="Bars" onPress={showBars} />
    </View>
  )
}

function RightToLeftStory() {
  return (
    <DirectionProvider direction="rtl">
      <View dir="rtl">
        <Chart
          formatValue={writeVisits}
          series={oneSeries}
          type="bars"
          entrance="none"
        />
      </View>
    </DirectionProvider>
  )
}

function WideBoxStory() {
  return (
    <View>
      <ChartLine entrance="none" series={oneSeries} style={styles.wideBox} />
      <Chart entrance="none" series={oneSeries} style={styles.wideBox} />
    </View>
  )
}

const styles = StyleSheet.create({
  wideBox: {
    width: 500,
  },
})

function writeVisits(amount: number) {
  return `${amount} people`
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

async function drawInAndSettleAway({ canvas, userEvent }: PlayStep) {
  const { endMovements } = holdMovements()

  await userEvent.click(canvas.getByRole('button', { name: 'Show the chart' }))

  const chart = canvas.getByRole('slider')

  // The numbers are there at once, the line only when it is drawn.
  await waitFor(function checkMeasured() {
    expect(chart.querySelector('svg')).toBeInTheDocument()
  })
  await expect(canvas.getByText('Mar')).toBeVisible()
  await expect(countDrawn(chart, 'path')).toBe(0)

  await endMovements()
  await expect(countDrawn(chart, 'path')).toBe(1)

  await userEvent.click(canvas.getByRole('button', { name: 'Fewer months' }))

  // Both are there while they change places, and then only the new one.
  await expect(chart.querySelectorAll('svg')).toHaveLength(2)
  await endMovements()
  await expect(chart.querySelectorAll('svg')).toHaveLength(1)
}

async function changeFiveShops({ canvas, userEvent }: PlayStep) {
  const reactErrors = spyOn(console, 'error')
  const chart = canvas.getByRole('slider')

  await waitFor(function checkFiveLines() {
    expect(countDrawn(chart, 'path')).toBe(5)
  })

  await userEvent.click(canvas.getByRole('button', { name: 'Steps' }))
  await waitFor(function checkFiveSteps() {
    expect(countDrawn(chart, 'path')).toBe(5)
  })

  await userEvent.click(canvas.getByRole('button', { name: 'Bars' }))
  await waitFor(function checkNoLineIsLeft() {
    expect(countDrawn(chart, 'path')).toBe(0)
  })

  await expect(reactErrors).not.toHaveBeenCalled()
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

async function pointAt(chart: HTMLElement, shareFromLeft: number) {
  await waitFor(function checkMeasured() {
    expect(chart.querySelector('svg')).toBeVisible()
  })

  const drawing = chart.querySelector('svg')

  if (drawing == null) {
    throw new Error('The chart has no drawing.')
  }

  const place = drawing.getBoundingClientRect()
  const pointedAt = {
    clientX: place.left + place.width * shareFromLeft,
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
}

// The first month stands on the right there, so the last one is on the left.
async function readFromRightToLeft({ canvas }: PlayStep) {
  const chart = canvas.getByRole('slider')

  await pointAt(chart, 0.1)

  await waitFor(function checkReading() {
    expect(chart).toHaveAttribute('aria-valuetext', 'Jun: Visits 120 people')
  })
}

async function readByPointing({ canvas }: PlayStep) {
  const chart = canvas.getByRole('slider')

  await pointAt(chart, 0.58)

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

export const DrawsInAndSettlesAway: Story = {
  render: LateChartStory,
  play: drawInAndSettleAway,
}

// An app that has a ChartLine in a wide box sees the same size as before.
export const OnlyTheNewChartFillsAWideBox: Story = {
  render: WideBoxStory,
  async play({ canvas }) {
    const [chartLine, chart] = canvas.getAllByRole('slider')

    await expect(chartLine?.offsetWidth).toBe(312)
    await expect(chart?.offsetWidth).toBe(500)
  },
}

export const EverySeriesKeepsItsOwnLine: Story = {
  render: FiveShopsStory,
  play: changeFiveShops,
}

export const RightToLeft: Story = {
  render: RightToLeftStory,
  play: readFromRightToLeft,
}

export const ReadByArrowKeys: Story = {
  render: StackedStory,
  play: readByArrowKeys,
}

export const ReadByPointing: Story = {
  render: LineTwoStory,
  play: readByPointing,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { CandlestickChart } from 'touchmade/candlestick-chart'

import copy from '@/copy/candlestick-chart.json'
import { CandlestickChartExamples } from '@/examples/charts/candlestick-chart-examples'
import { CandlestickChartShowcase } from '@/examples/charts/candlestick-chart-showcase'

const meta = {
  title: 'Candlestick chart',
  component: CandlestickChartExamples,
} satisfies Meta<typeof CandlestickChartExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const newDay = { label: '11 May', open: 57, high: 60, low: 50, close: 51 }

const narrowLook = { width: 200 }
const narrowDays = copy.harbour.opens.map(function createDay(open, place) {
  return {
    label: `Day ${place + 1}`,
    open,
    high: copy.harbour.highs[place] ?? open,
    low: copy.harbour.lows[place] ?? open,
    close: copy.harbour.closes[place] ?? open,
  }
})

function ShowcaseStory() {
  return <CandlestickChartShowcase />
}

function NewDayStory() {
  const [days, setDays] = useState(copy.playDays)

  function addDay() {
    setDays([...days, newDay])
  }

  return (
    <View>
      <CandlestickChart
        days={days}
        entrance="none"
        label={copy.showcaseLabel}
        span={4}
      />
      <Button entrance="none" label="Next day" onPress={addDay} />
    </View>
  )
}

function NoDaysStory() {
  return (
    <CandlestickChart days={[]} entrance="none" label={copy.showcaseLabel} />
  )
}

// The latest day is there from the start, the arrows go back in time.
async function readByArrowKeys({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider')

  await expect(canvas.getByText('€51.29')).toBeVisible()

  chart.focus()
  await userEvent.keyboard('{ArrowLeft}')

  await expect(canvas.getByText('€51.58')).toBeVisible()
  await expect(canvas.getByText('-1.64%')).toBeVisible()
  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    '31 Mar: Close €51.58, -1.64%, Open €52.24, High €52.55, Low €51.26, Volume 454K',
  )
}

async function showThreeMonths({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider')

  await expect(chart).toHaveAttribute('aria-valuemax', '22')
  await userEvent.click(canvas.getByRole('tab', { name: copy.showcaseQuarter }))
  await expect(chart).toHaveAttribute('aria-valuemax', '64')

  chart.focus()
  await userEvent.keyboard('{Home}')
  await expect(canvas.getByText('€41.50')).toBeVisible()
}

async function addNewDay({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('57')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Next day' }))

  await expect(canvas.getByText('-10.53%')).toBeVisible()

  // Four days stay in sight, so the oldest one has left.
  await waitFor(function checkOldestIsGone() {
    expect(canvas.queryByText('5 May')).toBeNull()
  })
}

function NarrowStory() {
  return (
    <CandlestickChart
      days={narrowDays}
      entrance="none"
      label={copy.showcaseLabel}
      style={narrowLook}
    />
  )
}

async function readJoinedDays({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider')

  // The chart can only join days once its width is measured.
  await expect(await canvas.findByText('1 candle = 2 days')).toBeVisible()
  await expect(chart).toHaveAttribute('aria-valuemax', '32')

  chart.focus()
  await userEvent.keyboard('{Home}')
  await expect(canvas.getByText('Day 1 - Day 2')).toBeVisible()
}

async function readEmptyChart({ canvas }: PlayStep) {
  await expect(canvas.getByText('No prices yet')).toBeVisible()
}

export const Examples: Story = {}

export const ReadByArrowKeys: Story = {
  render: ShowcaseStory,
  play: readByArrowKeys,
}

export const ThreeMonths: Story = {
  render: ShowcaseStory,
  play: showThreeMonths,
}

export const ANewDaySlidesIn: Story = {
  render: NewDayStory,
  play: addNewDay,
}

export const DaysShareACandle: Story = {
  render: NarrowStory,
  play: readJoinedDays,
}

export const NoDays: Story = {
  render: NoDaysStory,
  play: readEmptyChart,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { TideChart } from 'touchmade/tide-chart'

import copy from '@/copy/tide-chart.json'
import { TideChartExamples } from '@/examples/charts/tide-chart-examples'
import {
  saintMaloTides,
  TideChartShowcase,
} from '@/examples/charts/tide-chart-showcase'

const meta = {
  title: 'Tide chart',
  component: TideChartShowcase,
} satisfies Meta<typeof TideChartShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function slidesThroughTheDay({ canvas, userEvent }: PlayStep) {
  const sea = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await expect(sea).toHaveAttribute(
    'aria-valuetext',
    '07:20, 9.0 m, Rising until 09:20',
  )

  sea.focus()
  await userEvent.keyboard('{PageUp}{PageUp}')
  await expect(sea).toHaveAttribute(
    'aria-valuetext',
    '09:20, 11.6 m, High tide',
  )

  await userEvent.keyboard('{ArrowRight}')
  await expect(canvas.getByText('Falling until 15:45')).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: 'Low tide, 15:45, 2.2 m' }),
  )
  await expect(sea).toHaveAttribute('aria-valuenow', '945')

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseNow }))
  await expect(sea).toHaveAttribute('aria-valuenow', '440')
}

async function saysWhenNobodyMeasured({ canvas, userEvent }: PlayStep) {
  const gauge = canvas.getByRole('slider', { name: copy.gapLabel })

  gauge.focus()
  await userEvent.keyboard('{PageUp}{PageUp}{PageUp}')

  await expect(gauge).toHaveAttribute(
    'aria-valuetext',
    '09:00, No reading for this time',
  )
}

async function hasNoSeaWithoutReadings({ canvas }: PlayStep) {
  await expect(canvas.getByText('No tide times for this day')).toBeVisible()
  await expect(canvas.queryByRole('slider')).toBeNull()
}

async function goesLaterToTheLeft({ canvas, userEvent }: PlayStep) {
  const sea = canvas.getByRole('slider')

  sea.focus()
  await userEvent.keyboard('{ArrowLeft}')

  await expect(sea).toHaveAttribute('aria-valuenow', '730')
}

const hearMinute = fn()

async function saysEachMinuteOnce({ canvas, userEvent }: PlayStep) {
  hearMinute.mockClear()

  const lowTide = canvas.getByRole('button', {
    name: 'Low tide, 15:45, 2.2 m',
  })

  await userEvent.click(lowTide)
  await userEvent.click(lowTide)

  await expect(hearMinute).toHaveBeenCalledTimes(1)
}

function showListeningChart() {
  return <TideChart onValueChange={hearMinute} readings={saintMaloTides} />
}

function showPreview() {
  return <TideChartExamples />
}

function showNothing() {
  return <TideChart readings={[]} />
}

function showFromRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <TideChart readings={saintMaloTides} sunrise={387} sunset={1302} />
    </DirectionProvider>
  )
}

export const ThroughTheDay: Story = {
  play: slidesThroughTheDay,
}

export const TheSameTideTwice: Story = {
  render: showListeningChart,
  play: saysEachMinuteOnce,
}

export const GaugeThatWasOff: Story = {
  render: showPreview,
  play: saysWhenNobodyMeasured,
}

export const NoReadings: Story = {
  render: showNothing,
  play: hasNoSeaWithoutReadings,
}

export const FromRightToLeft: Story = {
  render: showFromRightToLeft,
  play: goesLaterToTheLeft,
}

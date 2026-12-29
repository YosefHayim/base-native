import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { LiveChart } from 'touchmade/live-chart'

import copy from '@/copy/live-chart.json'
import { LiveChartShowcase } from '@/examples/charts/live-chart-showcase'

const meta = {
  title: 'Live chart',
  component: LiveChartShowcase,
} satisfies Meta<typeof LiveChartShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const firstPoints = [
  { time: 0, value: 10 },
  { time: 1000, value: 12 },
  { time: 2000, value: 14 },
  { time: 3000, value: 16 },
]

// New values come with a button, so the story never waits for a clock.
function ButtonFeedStory() {
  const [points, setPoints] = useState(firstPoints)

  function addValue() {
    const place = points.length

    setPoints([...points, { time: place * 1000, value: 10 + place * 2 }])
  }

  function skipTime() {
    const lastTime = points.at(-1)?.time ?? 0

    setPoints([...points, { time: lastTime + 5000, value: 50 }])
  }

  return (
    <View>
      <LiveChart
        entrance="none"
        label={copy.sampleLabel}
        points={points}
        seconds={10}
      />
      <Button entrance="none" label="Next value" onPress={addValue} />
      <Button entrance="none" label="Value after a break" onPress={skipTime} />
    </View>
  )
}

function NoValuesStory() {
  return <LiveChart entrance="none" label={copy.sampleLabel} points={[]} />
}

async function pauseAndGoOn({ canvas, userEvent }: PlayStep) {
  const addValue = canvas.getByRole('button', { name: 'Next value' })

  await expect(canvas.getByText('Live')).toBeVisible()

  // The scale beside the plot may have the same number.
  await expect(canvas.getAllByText('16')[0]).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Pause' }))
  await userEvent.click(addValue)
  await userEvent.click(addValue)

  await expect(canvas.getByText('Paused')).toBeVisible()
  await expect(canvas.getByText('2 new')).toBeVisible()
  await expect(canvas.getAllByText('16')[0]).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))
  await expect(canvas.getByText('Live')).toBeVisible()
  await expect(canvas.queryByText('2 new')).toBeNull()

  await waitFor(function checkLatestValue() {
    expect(canvas.getAllByText('20')[0]).toBeVisible()
  })
}

// It stands still while somebody reads, although values keep coming.
async function readWhileValuesCome({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider', { name: copy.sampleLabel })

  chart.focus()
  await userEvent.keyboard('{Home}')
  await expect(chart).toHaveAttribute('aria-valuetext', 'No data, 10 s ago')
  await userEvent.keyboard('{End}')
  await expect(chart).toHaveAttribute('aria-valuetext', '16, now')
}

async function seeTheGap({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Value after a break' }),
  )

  await expect(await canvas.findByText('No data')).toBeVisible()
}

async function loseTheConnection({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseLose }))
  await expect(canvas.getAllByText('Connection lost')[0]).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseReconnect }),
  )
  await expect(canvas.getByText('Live')).toBeVisible()
}

async function waitForFirstValue({ canvas }: PlayStep) {
  await expect(canvas.getByText('Waiting for the first value')).toBeVisible()
}

export const Showcase: Story = { play: loseTheConnection }

export const ValuesWaitWhilePaused: Story = {
  render: ButtonFeedStory,
  play: pauseAndGoOn,
}

export const ReadByArrowKeys: Story = {
  render: ButtonFeedStory,
  play: readWhileValuesCome,
}

export const ABreakIsAGap: Story = {
  render: ButtonFeedStory,
  play: seeTheGap,
}

export const NoValues: Story = {
  render: NoValuesStory,
  play: waitForFirstValue,
}

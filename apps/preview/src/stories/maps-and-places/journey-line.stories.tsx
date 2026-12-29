import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'
import { JourneyLine } from 'touchmade/journey-line'

import copy from '@/copy/journey-line.json'
import { JourneyLineShowcase } from '@/examples/maps-and-places/journey-line-showcase'

const meta = {
  title: 'Journey line',
  component: JourneyLineShowcase,
} satisfies Meta<typeof JourneyLineShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function expectSpoken({ canvas }: PlayStep, sentence: string) {
  const status = canvas.getByRole('progressbar', { name: copy.showcaseTitle })

  await expect(status).toHaveAttribute('aria-valuetext', sentence)
}

async function delayThenTravel(step: PlayStep) {
  const { canvas, userEvent } = step

  await expectSpoken(step, '1 of 5, next Aveiro, 14:52, on time')

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseDelay }),
  )
  await expectSpoken(step, '1 of 5, next Aveiro, 15:04, 12 minutes late')
  await expect(canvas.getByText('14:52')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseNext }))
  await expectSpoken(step, '2 of 5, next Coimbra-B, 15:30, 12 minutes late')
}

async function travelToTheEnd(step: PlayStep) {
  const { canvas, userEvent } = step
  const nextButton = canvas.getByRole('button', { name: copy.showcaseNext })

  await userEvent.click(nextButton)
  await userEvent.click(nextButton)
  await userEvent.click(nextButton)
  await userEvent.click(nextButton)

  await expectSpoken(step, '5 of 5, arrived Lisboa Oriente, 16:54, on time')

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseRestart }),
  )
  await expectSpoken(step, '1 of 5, next Aveiro, 14:52, on time')
}

const SHORTENED_WAY = [
  { id: 'porto', title: 'Porto', planned: 860 },
  { id: 'aveiro', title: 'Aveiro', planned: 900 },
  { id: 'lisboa', title: 'Lisboa', planned: 1020, skipped: true },
]

function showShortenedWay() {
  return <JourneyLine layout="horizontal" now={870} stops={SHORTENED_WAY} />
}

async function endsAtTheLastServedStop({ canvas }: PlayStep) {
  // Aveiro is both the next stop and the end of the line.
  await expect(canvas.getAllByText('Aveiro')).toHaveLength(2)
  await expect(canvas.queryByText('Lisboa')).toBeNull()
}

const LIVE_STOPS = [
  { id: 'porto', title: 'Porto', planned: 860 },
  { id: 'aveiro', title: 'Aveiro', planned: 900, expected: 900.3 },
]

function showLiveGuess() {
  return <JourneyLine now={870} stops={LIVE_STOPS} />
}

async function strikesNoEqualTime({ canvas }: PlayStep) {
  // Once in the heading and once beside the stop, never struck.
  await expect(canvas.getAllByText('15:00')).toHaveLength(2)
}

const LATE_EVENING = [
  { id: 'porto', title: 'Porto', planned: 1250 },
  { id: 'aveiro', title: 'Aveiro', planned: 1270, expected: 1282 },
  { id: 'lisboa', title: 'Lisboa', planned: 1280, expected: 1292 },
  { id: 'faro', title: 'Faro', planned: 1400, expected: 1412 },
]

function writeAfternoonTime(minutes: number) {
  const hours = Math.floor(minutes / 60) - 12
  const restMinutes = String(minutes % 60).padStart(2, '0')

  return `${hours}:${restMinutes} PM`
}

function showTwelveHourClock() {
  return (
    <JourneyLine
      formatTime={writeAfternoonTime}
      now={1260}
      stops={LATE_EVENING}
    />
  )
}

async function keepsTimesApart({ canvas }: PlayStep) {
  const lateTime = canvas.getByText('9:10 PM')
  const nextTime = canvas.getByText('9:32 PM')

  // The struck time of one stop ends before the time of the next one.
  await expect(lateTime.getBoundingClientRect().bottom).toBeLessThanOrEqual(
    nextTime.getBoundingClientRect().top,
  )
}

export const TwelveHourClock: Story = {
  render: showTwelveHourClock,
  play: keepsTimesApart,
}

export const EndsBeforeSkippedStop: Story = {
  render: showShortenedWay,
  play: endsAtTheLastServedStop,
}

export const LiveGuessOnTime: Story = {
  render: showLiveGuess,
  play: strikesNoEqualTime,
}

export const Delayed: Story = {
  play: delayThenTravel,
}

export const Arrived: Story = {
  play: travelToTheEnd,
}

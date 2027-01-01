import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'
import { CompassFieldPlaces } from '@/components/ai/compass-field/places'
import { MapStopsShowcase } from '@/components/maps-and-places/map-stops/showcase'
import stopsCopy from '@/components/maps-and-places/map-stops/words.json'
import copy from '@/copy/my-place.json'

import {
  pretendToBeInLisbon,
  pretendToRefuse,
} from '@/stories/steps/pretended-location'

const meta = {
  title: 'Use my location',
  component: MapStopsShowcase,
} satisfies Meta<typeof MapStopsShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const SAVED_NAME = 'touchmade-my-place'

async function findAndForget({ canvas, userEvent }: PlayStep) {
  // Nothing is asked before the press.
  await expect(navigator.geolocation.getCurrentPosition).not.toHaveBeenCalled()

  await userEvent.click(canvas.getByRole('button', { name: copy.use }))
  await expect(await canvas.findByText(stopsCopy.youAreHere)).toBeVisible()
  await expect(localStorage.getItem(SAVED_NAME)).toContain('38.714')
  // More exact than a street block is never kept.
  await expect(localStorage.getItem(SAVED_NAME)).not.toContain('38.7139')

  await userEvent.click(canvas.getByRole('button', { name: copy.forget }))
  await expect(await canvas.findByText(stopsCopy.showcaseTitle)).toBeVisible()
  await expect(localStorage.getItem(SAVED_NAME)).toBe(null)
}

async function keepTheInventedPlace({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.use }))

  await expect(await canvas.findByText(copy.refusedLine)).toBeVisible()
  await expect(canvas.getByText(stopsCopy.showcaseTitle)).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: copy.tryAgain }),
  ).toBeVisible()
}

async function measureTheWay({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('Tokyo is north-east of Lisbon')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.use }))
  await userEvent.click(canvas.getByRole('radio', { name: 'Rio' }))

  await expect(
    await canvas.findByText('Rio is south-west of you'),
  ).toBeVisible()
  await expect(canvas.getByText('7,715 km')).toBeVisible()
}

export const FoundAndForgotten: Story = {
  beforeEach: pretendToBeInLisbon,
  play: findAndForget,
}

export const Refused: Story = {
  beforeEach: pretendToRefuse,
  play: keepTheInventedPlace,
}

export const PointingToACity: Story = {
  beforeEach: pretendToBeInLisbon,
  render: CompassFieldPlaces,
  play: measureTheWay,
}

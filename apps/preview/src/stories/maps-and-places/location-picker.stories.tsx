import type { Meta, StoryObj } from '@storybook/react-native'
import { View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { LocationPicker, type MapPoint } from 'touchmade/location-picker'

import copy from '@/copy/location-picker.json'
import { LocationPickerShowcase } from '@/examples/maps-and-places/location-picker-showcase'

import { pretendToBeInLisbon } from '@/stories/steps/pretended-location'

const meta = {
  title: 'Location picker',
  component: LocationPickerShowcase,
} satisfies Meta<typeof LocationPickerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const ONE_LOOKUP = { timeout: 3000 }

async function chooseMyPlace({ canvas, userEvent }: PlayStep) {
  const confirm = canvas.getByRole('button', { name: copy.showcaseConfirm })

  await expect(confirm).toHaveAttribute('aria-disabled', 'true')
  await canvas.findByText('Rua dos Barcos 78', undefined, ONE_LOOKUP)

  await userEvent.click(canvas.getByRole('button', { name: 'Go to my place' }))
  await canvas.findByText('Rua Grande 87', undefined, ONE_LOOKUP)
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseConfirm }),
  )

  await expect(await canvas.findByText(copy.showcaseDone)).toBeVisible()
}

async function moveWithTheArrows({ canvas, userEvent }: PlayStep) {
  await canvas.findByText('Rua dos Barcos 78', undefined, ONE_LOOKUP)

  canvas.getByRole('application').focus()
  // Fifty meters each, over the river.
  await userEvent.keyboard('{Shift>}{ArrowDown}{ArrowDown}{ArrowDown}{/Shift}')

  await canvas.findByText(copy.inTheRiver, undefined, ONE_LOOKUP)
  await expect(
    canvas.getByRole('button', { name: copy.showcaseConfirm }),
  ).toHaveAttribute('aria-disabled', 'true')
}

const start = { latitude: 41.14, longitude: -8.61 }
const myPlace = { latitude: 41.2, longitude: -8.7 }
const keepPoint = fn()

let answerLate: (point: MapPoint) => void = function answerNobody() {}

function findMyPlaceLate() {
  return new Promise<MapPoint>(function waitForTheAnswer(resolve) {
    answerLate = resolve
  })
}

async function findNoAddress() {
  return null
}

function showSlowPhone() {
  return (
    <LocationPicker
      defaultValue={start}
      entrance="none"
      onFindAddress={findNoAddress}
      onFindMyPlace={findMyPlaceLate}
      onValueChange={keepPoint}
    >
      <View />
    </LocationPicker>
  )
}

async function moveBeforeTheAnswer({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Go to my place' }))
  canvas.getByRole('application').focus()
  await userEvent.keyboard('{ArrowUp}')
  await expect(keepPoint).toHaveBeenCalledTimes(1)

  answerLate(myPlace)
  await waitFor(function stopsLooking() {
    return expect(
      canvas.getByRole('button', { name: 'Go to my place' }),
    ).not.toHaveAttribute('aria-disabled', 'true')
  })

  await expect(keepPoint).toHaveBeenCalledTimes(1)
}

export const LateAnswerLeavesTheChosenPlace: Story = {
  render: showSlowPhone,
  play: moveBeforeTheAnswer,
}

export const DeliveringToMyPlace: Story = {
  beforeEach: pretendToBeInLisbon,
  play: chooseMyPlace,
}

export const MovingWithTheArrowKeys: Story = {
  play: moveWithTheArrows,
}

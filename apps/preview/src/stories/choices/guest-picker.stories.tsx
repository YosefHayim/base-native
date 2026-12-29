import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, screen } from 'storybook/test'
import { GuestPicker } from 'touchmade/guest-picker'

import {
  alone,
  couple,
  fiveGuests,
  missingAge,
} from '@/examples/choices/guest-picker-example'

const meta = {
  title: 'Guest picker',
  component: GuestPicker,
  args: {
    defaultValue: couple,
    entrance: 'none',
    onValueChange: fn(),
  },
} satisfies Meta<typeof GuestPicker>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function press({ canvas, userEvent }: PlayStep, name: string) {
  await userEvent.click(canvas.getByRole('button', { name }))
}

async function bringARoom(step: PlayStep) {
  const { args, canvas } = step

  await press(step, 'One more adult')
  await press(step, 'One more adult')
  await press(step, 'One more adult')
  await expect(args.onValueChange).toHaveBeenLastCalledWith({
    adults: 5,
    childAges: [],
    rooms: 2,
  })
  await expect(canvas.getByText('Needed for 5 guests')).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'One room fewer' }),
  ).toBeDisabled()

  await press(step, 'One adult fewer')
  await expect(args.onValueChange).toHaveBeenLastCalledWith({
    adults: 4,
    childAges: [],
    rooms: 1,
  })
}

async function keepTheChosenRoom(step: PlayStep) {
  await press(step, 'One more room')
  await press(step, 'One more child')
  await press(step, 'One child fewer')
  await expect(step.args.onValueChange).toHaveBeenLastCalledWith({
    ...couple,
    rooms: 2,
  })
  await expect(
    step.canvas.getByRole('button', { name: 'One adult fewer' }),
  ).toBeDisabled()
}

async function refuseALonelyRoom({ canvas }: PlayStep) {
  await expect(canvas.getByText('Adult in every room')).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'One more room' }),
  ).toBeDisabled()
}

async function chooseAnAge(step: PlayStep) {
  const { args, canvas, userEvent } = step
  const openAge = canvas.getByRole('combobox', { name: 'Age of child 2' })

  await expect(openAge).toHaveTextContent('Choose')
  await userEvent.click(openAge)
  await userEvent.click(await screen.findByRole('option', { name: 'Under 1' }))
  await expect(args.onValueChange).toHaveBeenLastCalledWith({
    ...missingAge,
    childAges: [4, 0],
  })
  await expect(
    canvas.getByRole('combobox', { name: 'Age of child 2, Under 1' }),
  ).toBeVisible()
}

async function askAgainForANewChild(step: PlayStep) {
  await press(step, 'One child fewer')
  await press(step, 'One more child')
  await expect(
    step.canvas.getByRole('combobox', { name: 'Age of child 2' }),
  ).toHaveTextContent('Choose')
}

async function typeTooMany({ args, canvas, userEvent }: PlayStep) {
  const adults = canvas.getByRole('textbox', { name: 'Adults' })

  await userEvent.clear(adults)
  await userEvent.type(adults, '99')
  await userEvent.tab()
  await expect(args.onValueChange).toHaveBeenLastCalledWith({
    adults: 32,
    childAges: [],
    rooms: 8,
  })
}

async function showNoRooms({ canvas }: PlayStep) {
  await expect(canvas.queryByText('Rooms')).not.toBeInTheDocument()
  await expect(canvas.queryByText('Children')).not.toBeInTheDocument()
  await expect(canvas.getByText('Adults')).toBeVisible()
}

async function offerNothing({ canvas }: PlayStep) {
  for (const button of canvas.getAllByRole('button')) {
    await expect(button).toBeDisabled()
  }

  for (const list of canvas.getAllByRole('combobox')) {
    await expect(list).toHaveAttribute('aria-disabled', 'true')
  }
}

export const TheFifthGuestBringsARoomAndTakesItAlong: Story = {
  play: bringARoom,
}

export const ARoomThatWasChosenStays: Story = { play: keepTheChosenRoom }

export const OneAdultCannotTakeTwoRooms: Story = {
  args: { defaultValue: alone },
  play: refuseALonelyRoom,
}

export const AMissingAgeIsChosen: Story = {
  args: { defaultValue: missingAge },
  play: chooseAnAge,
}

export const AnotherChildHasNoAgeYet: Story = {
  args: { defaultValue: { ...couple, childAges: [4, 7] } },
  play: askAgainForANewChild,
}

export const ATypedNumberStopsAtTheMost: Story = { play: typeTooMany }

export const WhatCannotBeChosenIsNotShown: Story = {
  args: { maxRooms: 1, maxChildren: 0 },
  play: showNoRooms,
}

export const DisabledItCannotBeChanged: Story = {
  args: { defaultValue: fiveGuests, disabled: true },
  play: offerNothing,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { SeatMap, type SeatRow, type SeatState } from 'touchmade/seat-map'

import { SeatMapShowcase } from '@/examples/maps-and-places/seat-map-showcase'

const meta = {
  title: 'Seat map',
  component: SeatMapShowcase,
} satisfies Meta<typeof SeatMapShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function bookTwoSeats({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: 'Book F7 and F8' }),
  ).toBeVisible()

  const seat = await canvas.findByRole('button', {
    name: 'Row G, seat 3, €11.50, free',
  })

  await userEvent.click(seat)

  await expect(canvas.getByText('€23.00')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Book G3 and G4' }))

  await expect(canvas.getByText('Booked: G3 and G4')).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Row G, seat 3, €11.50, taken' }),
  ).toBeVisible()
}

async function walkWithArrows({ canvas, userEvent }: PlayStep) {
  const seat = await canvas.findByRole('button', {
    name: 'Row F, seat 7, €11.50, chosen',
  })

  seat.focus()
  await userEvent.keyboard('{ArrowRight}')

  await expect(
    canvas.getByRole('button', { name: 'Row F, seat 8, €11.50, chosen' }),
  ).toHaveFocus()
}

function HallThatSells() {
  const [isSold, setIsSold] = useState(false)
  const [told, setTold] = useState('nothing')
  let state: SeatState = 'free'

  if (isSold) {
    state = 'taken'
  }

  const rows = [
    { id: 'a', label: 'A', seats: [{ id: 'A1', label: '1', state }] },
  ]

  function sellOrReturn() {
    setIsSold(isSold == false)
  }

  function remember(seatIds: string[]) {
    setTold(`told [${seatIds.join(' ')}]`)
  }

  return (
    <View>
      <Button label="Sell or return" onPress={sellOrReturn} />
      <Text>{told}</Text>
      <SeatMap onValueChange={remember} rows={rows} />
    </View>
  )
}

function showHallThatSells() {
  return <HallThatSells />
}

async function loseChosenSeat({ canvas, userEvent }: PlayStep) {
  const free = 'Row A, seat 1, free'

  await userEvent.click(await canvas.findByRole('button', { name: free }))
  await expect(canvas.getByText('told [A1]')).toBeVisible()

  const sell = canvas.getByRole('button', { name: 'Sell or return' })

  await userEvent.click(sell)
  await expect(canvas.getByText('told []')).toBeVisible()

  await userEvent.click(sell)
  await expect(canvas.getByRole('button', { name: free })).toBeVisible()
}

async function tabIntoTheCloserRoom({ canvas, userEvent }: PlayStep) {
  const seat = await canvas.findByRole('button', {
    name: 'Row A, seat 1, €11.50, taken',
  })

  await userEvent.click(canvas.getByRole('button', { name: 'Closer' }))
  await userEvent.tab({ shift: true })
  await expect(seat).toHaveFocus()

  const room = seat.parentElement?.parentElement

  if (room == null) {
    throw new Error('The room is missing')
  }

  await waitFor(function seatIsInsideTheRoom() {
    const seatPlace = seat.getBoundingClientRect()
    const roomPlace = room.getBoundingClientRect()

    expect(seatPlace.left).toBeGreaterThanOrEqual(roomPlace.left)
    expect(seatPlace.top).toBeGreaterThanOrEqual(roomPlace.top)
  })
}

const heardSeats = fn()

const oneRow = [
  { id: 'a', label: 'A', seats: [{ id: 'A1', label: '1', state: 'free' }] },
] satisfies SeatRow[]

function showClosedSale() {
  return <SeatMap disabled onValueChange={heardSeats} rows={oneRow} />
}

async function pressInClosedSale({ canvas, userEvent }: PlayStep) {
  const seat = await canvas.findByRole('button', {
    name: 'Row A, seat 1, free',
  })

  await userEvent.click(seat)

  await expect(seat).toHaveAttribute('aria-pressed', 'false')
  await expect(seat).toHaveAttribute('aria-disabled', 'true')
  await expect(heardSeats).not.toHaveBeenCalled()
}

export const FocusStaysInViewWhenCloser: Story = {
  play: tabIntoTheCloserRoom,
}

export const NothingIsChosenWhenClosed: Story = {
  render: showClosedSale,
  play: pressInClosedSale,
}

export const LosingAChosenSeat: Story = {
  render: showHallThatSells,
  play: loseChosenSeat,
}

export const BookingTwoSeats: Story = {
  play: bookTwoSeats,
}

export const WalkingWithArrows: Story = {
  play: walkWithArrows,
}

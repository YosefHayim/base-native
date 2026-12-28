import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { SortableGrid, type SortableGridItem } from 'touchmade/sortable-grid'

import { SortableGridShowcase } from '@/pages/sortable-grid-showcase'

const meta = {
  title: 'Sortable grid',
  component: SortableGridShowcase,
} satisfies Meta<typeof SortableGridShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const FIRST_ROOMS: readonly SortableGridItem[] = [
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'sauna', label: 'Sauna' },
  { id: 'balcony', label: 'Balcony' },
  { id: 'bedroom', label: 'Bedroom' },
]

const ATTIC = { id: 'attic', label: 'Attic' }

function RoomPhotos() {
  const [rooms, setRooms] = useState(FIRST_ROOMS)

  function addAttic() {
    setRooms([...rooms, ATTIC])
  }

  const roomNames = rooms.map(function readName(room) {
    return room.label
  })

  return (
    <View style={looks.column}>
      <SortableGrid
        entrance="none"
        items={rooms}
        label="Rooms"
        maxItems={5}
        onAdd={addAttic}
        onItemsChange={setRooms}
        removable
      />
      <Text testID="rooms">{roomNames.join(', ')}</Text>
    </View>
  )
}

function showRooms() {
  return <RoomPhotos />
}

function showRoomsRightToLeft() {
  return (
    <DirectionProvider direction="rtl">
      <RoomPhotos />
    </DirectionProvider>
  )
}

async function waitForFirstLayout() {
  function waitForFrame(finish: (time: number) => void) {
    requestAnimationFrame(finish)
  }

  await new Promise(waitForFrame)
  await new Promise(waitForFrame)
}

function readMiddle(element: HTMLElement) {
  const { left, top, width, height } = element.getBoundingClientRect()
  const clientX = left + width / 2
  const clientY = top + height / 2

  return {
    clientX,
    clientY,
    pageX: clientX + window.scrollX,
    pageY: clientY + window.scrollY,
  }
}

async function dragOntoTheCover({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()

  const bedroom = canvas.getByRole('button', { name: 'Bedroom, 4 of 4' })
  const kitchen = canvas.getByRole('button', { name: 'Kitchen, 1 of 4' })
  const start = readMiddle(bedroom)
  const cover = readMiddle(kitchen)
  const firstStep = {
    ...start,
    clientX: start.clientX - 12,
    pageX: start.pageX - 12,
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: bedroom, coords: start },
    { target: bedroom, coords: firstStep },
    { target: bedroom, coords: cover },
    { target: bedroom, coords: cover },
    { keys: '[/MouseLeft]', target: bedroom, coords: cover },
  ])

  await expect(canvas.getByTestId('rooms')).toHaveTextContent(
    'Bedroom, Kitchen, Sauna, Balcony',
  )
}

async function sortWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()

  const rooms = canvas.getByTestId('rooms')
  const sauna = canvas.getByRole('button', { name: 'Sauna, 2 of 4' })

  sauna.focus()
  await userEvent.keyboard(' {ArrowLeft} ')
  await expect(rooms).toHaveTextContent('Sauna, Kitchen, Balcony, Bedroom')

  await userEvent.keyboard(' {ArrowRight}{Escape}')
  await expect(rooms).toHaveTextContent('Sauna, Kitchen, Balcony, Bedroom')

  await userEvent.keyboard('{Delete}')
  await expect(rooms).toHaveTextContent('Kitchen, Balcony, Bedroom')
  await expect(
    canvas.getByRole('button', { name: 'Kitchen, 1 of 3' }),
  ).toHaveFocus()
}

async function moveBackRightToLeft({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()

  const grid = canvas.getByRole('list').getBoundingClientRect()
  const kitchen = canvas.getByRole('button', { name: 'Kitchen, 1 of 4' })
  const cover = kitchen.getBoundingClientRect()

  await expect(cover.right).toBeCloseTo(grid.right, 0)
  await expect(cover.top).toBeCloseTo(grid.top, 0)

  canvas.getByRole('button', { name: 'Sauna, 2 of 4' }).focus()
  await userEvent.keyboard(' {ArrowRight} ')

  await expect(canvas.getByTestId('rooms')).toHaveTextContent(
    'Sauna, Kitchen, Balcony, Bedroom',
  )
}

async function removeAndAdd({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()

  const rooms = canvas.getByTestId('rooms')

  await userEvent.click(canvas.getByRole('button', { name: 'Remove Balcony' }))
  await expect(rooms).toHaveTextContent('Kitchen, Sauna, Bedroom')

  await userEvent.click(canvas.getByRole('button', { name: 'Add, 3 of 5' }))
  await expect(rooms).toHaveTextContent('Kitchen, Sauna, Bedroom, Attic')
}

const openPhoto = fn()

function showRoomsThatOpen() {
  return (
    <View style={looks.column}>
      <SortableGrid
        entrance="none"
        items={FIRST_ROOMS}
        label="Rooms"
        onItemPress={openPhoto}
      />
    </View>
  )
}

// A screen reader presses without a pointer, and the browser counts no click.
async function openWithAScreenReader({ canvas }: PlayStep) {
  await waitForFirstLayout()

  const sauna = canvas.getByRole('button', { name: 'Sauna, 2 of 4' })

  sauna.dispatchEvent(
    new PointerEvent('click', { bubbles: true, detail: 0, pointerType: '' }),
  )

  await expect(openPhoto).toHaveBeenCalledExactlyOnceWith(FIRST_ROOMS[1])
  await expect(
    canvas.getByRole('button', { name: 'Sauna, 2 of 4' }),
  ).toBeVisible()
}

export const ScreenReaderOpensAPhoto: Story = {
  render: showRoomsThatOpen,
  play: openWithAScreenReader,
}

export const Showcase: Story = {}

export const DragOntoTheCover: Story = {
  render: showRooms,
  play: dragOntoTheCover,
}

export const ByKeyboard: Story = {
  render: showRooms,
  play: sortWithTheKeyboard,
}

export const RemoveAndAdd: Story = { render: showRooms, play: removeAndAdd }

export const RightToLeft: Story = {
  render: showRoomsRightToLeft,
  play: dragOntoTheCover,
}

export const RightToLeftByKeyboard: Story = {
  render: showRoomsRightToLeft,
  play: moveBackRightToLeft,
}

const looks = StyleSheet.create({
  column: {
    width: 300,
    gap: 12,
  },
})

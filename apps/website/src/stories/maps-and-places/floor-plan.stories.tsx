import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'
import { FloorPlan, type FloorRoom } from 'touchmade/floor-plan'

import copy from '@/copy/floor-plan.json'
import { FloorPlanExamples } from '@/examples/maps-and-places/floor-plan-examples'
import { FloorPlanShowcase } from '@/examples/maps-and-places/floor-plan-showcase'

const meta = {
  title: 'Floor plan',
  component: FloorPlanShowcase,
} satisfies Meta<typeof FloorPlanShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function turnLights({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('3 lights on')).toBeVisible()

  await userEvent.click(canvas.getByRole('switch', { name: 'Bedroom, 19°' }))
  await expect(canvas.getByText('4 lights on')).toBeVisible()
  await expect(
    canvas.getByRole('switch', { name: 'Bedroom, 19°, light 100%, Chosen' }),
  ).toBeChecked()

  await userEvent.click(
    canvas.getByRole('switch', { name: 'Living room, 21.5°, light 80%' }),
  )
  await expect(canvas.getByText('0%')).toBeVisible()

  await userEvent.click(
    canvas.getByRole('switch', { name: 'Living room, 21.5°, Chosen' }),
  )
  await expect(canvas.getByText('80%')).toBeVisible()
}

async function turnAllOffAndOn({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseAllOff }),
  )
  await expect(canvas.getByText(copy.showcaseNoneOn)).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseEvening }),
  )
  await expect(canvas.getByText('3 lights on')).toBeVisible()
}

async function walkByKeyboard({ canvas, userEvent }: PlayStep) {
  const livingRoom = canvas.getByRole('switch', {
    name: 'Living room, 21.5°, light 80%, Chosen',
  })

  livingRoom.focus()

  await userEvent.tab()
  await expect(
    canvas.getByRole('switch', { name: 'Kitchen, 22°, light 100%' }),
  ).toHaveFocus()

  await userEvent.keyboard(' ')
  await expect(canvas.getByText('2 lights on')).toBeVisible()
}

async function chooseTable({ canvas, userEvent }: PlayStep) {
  const chosenTable = canvas.getByRole('button', { name: '4, Chosen' })

  await userEvent.click(canvas.getByRole('button', { name: '2' }))
  await expect(canvas.getByRole('button', { name: '2, Chosen' })).toBeVisible()
  await expect(chosenTable).toHaveAccessibleName('4')

  await userEvent.click(canvas.getByRole('button', { name: '2, Chosen' }))
  await expect(canvas.getByRole('button', { name: '2' })).toBeVisible()
}

async function keepClosedPlaces({ canvas }: PlayStep) {
  await expect(canvas.getByRole('button', { name: '7, Closed' })).toBeDisabled()
  await expect(
    canvas.getByRole('button', { name: 'Phone room, Closed' }),
  ).toBeDisabled()
  await expect(canvas.getByRole('button', { name: '1, Busy' })).toBeEnabled()
}

function showPreview() {
  return <FloorPlanExamples />
}

const closedRooms: FloorRoom[] = [
  {
    id: 'cellar',
    label: 'Cellar',
    state: 'closed',
    points: [
      [0, 0],
      [4, 0],
      [4, 4],
      [0, 4],
    ],
  },
]

function showClosedRoom() {
  return <FloorPlan defaultValue={{ cellar: 1 }} rooms={closedRooms} />
}

async function hearClosedRoom({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: 'Cellar, Closed' }),
  ).toBeDisabled()
}

export const RoomLights: Story = {
  play: turnLights,
}

export const AllOffAndOnAgain: Story = {
  play: turnAllOffAndOn,
}

export const ByKeyboard: Story = {
  play: walkByKeyboard,
}

export const ChoosingATable: Story = {
  render: showPreview,
  play: chooseTable,
}

export const ClosedRoomSaysNothingOfItsLight: Story = {
  render: showClosedRoom,
  play: hearClosedRoom,
}

export const ClosedPlacesStayClosed: Story = {
  render: showPreview,
  play: keepClosedPlaces,
}

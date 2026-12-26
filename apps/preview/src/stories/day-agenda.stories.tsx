import type { Meta, StoryObj } from '@storybook/react-native'
import { type AgendaEvent, DayAgenda } from 'base-native/day-agenda'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/day-agenda.json'
import { DayAgendaShowcase } from '@/pages/day-agenda-showcase'

const meta = {
  title: 'Day agenda',
  component: DayAgendaShowcase,
} satisfies Meta<typeof DayAgendaShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

interface MouseDrag {
  target: HTMLElement
  startY: number
  movedDown: number
}

const HALF_HOUR = 40
const reportChange = fn()

function waitForFrame() {
  return new Promise(function resolveLater(resolve) {
    requestAnimationFrame(resolve)
  })
}

async function waitForDrawing() {
  await waitForFrame()
  await waitForFrame()
}

function readMiddle(element: HTMLElement) {
  const place = element.getBoundingClientRect()

  return place.top + place.height / 2
}

function describeDrag({ target, startY, movedDown }: MouseDrag) {
  const place = target.getBoundingClientRect()
  const across = place.left + place.width / 2

  function readSpot(down: number) {
    return { clientX: across, pageX: across, clientY: down, pageY: down }
  }

  const grab = {
    keys: '[MouseLeft>]',
    target,
    coords: readSpot(startY),
  }
  const firstMove = { target, coords: readSpot(startY + movedDown / 2) }
  const lastMove = { target, coords: readSpot(startY + movedDown) }
  const release = {
    keys: '[/MouseLeft]',
    target,
    coords: readSpot(startY + movedDown),
  }

  return { hold: [grab, firstMove, lastMove], release }
}

async function movesAClient({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()

  const leo = canvas.getByRole('button', { name: /^Leo Brandt/ })
  const drag = describeDrag({
    target: leo,
    startY: readMiddle(leo),
    movedDown: HALF_HOUR + 5,
  })

  await userEvent.pointer(drag.hold)
  await expect(leo).toHaveAccessibleName('Leo Brandt, 11:30 – 12:00, Beard')

  await userEvent.pointer(drag.release)
  await expect(leo).toHaveAccessibleName('Leo Brandt, 11:30 – 12:00, Beard')
  await expect(
    canvas.getByText('Leo Brandt is now 11:30 – 12:00'),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseUndo }))
  await expect(leo).toHaveAccessibleName('Leo Brandt, 11:00 – 11:30, Beard')
}

async function makesAnAppointmentShorter({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()

  const ada = canvas.getByRole('button', { name: /^Ada Novak/ })
  const lowerEdge = canvas.getByRole('slider', { name: 'End, Ada Novak' })
  const drag = describeDrag({
    target: lowerEdge,
    startY: readMiddle(lowerEdge),
    movedDown: -HALF_HOUR,
  })

  await userEvent.pointer([...drag.hold, drag.release])

  await expect(ada).toHaveAccessibleName(
    'Ada Novak, 13:30 – 14:30, Colour and blow-dry',
  )
}

async function movesWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()

  const iris = canvas.getByRole('button', { name: /^Iris Lam/ })

  iris.focus()
  await userEvent.keyboard('{ArrowUp>5/}')

  await expect(iris).toHaveAccessibleName(
    'Iris Lam, 11:00 – 11:15, Fringe trim',
  )
  await expect(iris).toHaveFocus()

  await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}')

  await expect(iris).toHaveAccessibleName(
    'Iris Lam, 11:00 – 11:30, Fringe trim',
  )
}

async function addsWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()

  const freeTime = canvas.getByRole('slider', { name: copy.showcaseAdd })

  freeTime.focus()
  await userEvent.keyboard('{ArrowDown>4/}{Enter}')

  await expect(
    canvas.getByRole('button', { name: /^Walk-in, 10:00 – 10:30/ }),
  ).toBeVisible()
  await expect(canvas.getByText(/^6 clients/)).toBeVisible()
}

async function tellsAboutAPressedClient({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()
  await userEvent.click(canvas.getByRole('button', { name: /^Iris Lam/ }))

  await expect(
    canvas.getByText('Iris Lam: Fringe trim, 12:15 – 12:30'),
  ).toBeVisible()
}

const PLANNED: AgendaEvent = {
  id: 'fitting',
  title: 'Fitting',
  from: 600,
  to: 660,
}

const REPLANNED: AgendaEvent = { ...PLANNED, from: 720, to: 780 }

function ChangingApp() {
  const [event, setEvent] = useState(PLANNED)

  function replan() {
    setEvent(REPLANNED)
  }

  return (
    <View>
      <Pressable accessibilityRole="button" onPress={replan}>
        <Text>Replan</Text>
      </Pressable>
      <DayAgenda events={[event]} onEventChange={reportChange} />
    </View>
  )
}

function showChangingApp() {
  return <ChangingApp />
}

async function letsTheAppInterrupt({ canvas, userEvent }: PlayStep) {
  reportChange.mockClear()
  await waitForDrawing()

  const fitting = canvas.getByRole('button', { name: /^Fitting/ })
  const drag = describeDrag({
    target: fitting,
    startY: readMiddle(fitting),
    movedDown: HALF_HOUR,
  })

  await userEvent.pointer(drag.hold)
  await expect(fitting).toHaveAccessibleName('Fitting, 10:30 – 11:30')

  canvas.getByRole('button', { name: 'Replan' }).click()
  await waitForDrawing()
  await expect(fitting).toHaveAccessibleName('Fitting, 12:00 – 13:00')

  await userEvent.pointer(drag.release)
  await expect(fitting).toHaveAccessibleName('Fitting, 12:00 – 13:00')
  await expect(reportChange).not.toHaveBeenCalled()
}

function showReadOnly() {
  return <DayAgenda events={[PLANNED]} />
}

async function staysWhereItIs({ canvas }: PlayStep) {
  await expect(canvas.getByText('Fitting')).toBeVisible()
  await expect(canvas.queryByRole('button')).toBeNull()
  await expect(canvas.queryByRole('slider')).toBeNull()
}

export const MovedToAnotherTime: Story = { play: movesAClient }

export const MadeShorter: Story = { play: makesAnAppointmentShorter }

export const MovedByKeyboard: Story = { play: movesWithTheKeyboard }

export const AddedByKeyboard: Story = { play: addsWithTheKeyboard }

export const Pressed: Story = { play: tellsAboutAPressedClient }

export const ChangedByTheAppWhileHeld: Story = {
  render: showChangingApp,
  play: letsTheAppInterrupt,
}

export const OnlyToRead: Story = {
  render: showReadOnly,
  play: staysWhereItIs,
}

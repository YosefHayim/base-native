import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { TaskToHour } from 'touchmade/task-to-hour'

import { TaskToHourShowcase } from '@/pages/task-to-hour-showcase'

const meta = {
  title: 'Task to hour',
  component: TaskToHourShowcase,
} satisfies Meta<typeof TaskToHourShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

interface Spot {
  x: number
  y: number
}

const INVOICES = 'Send the March invoices'

function readMiddle(element: HTMLElement): Spot {
  const { left, top, width, height } = element.getBoundingClientRect()

  return { x: left + width / 2, y: top + height / 2 }
}

async function drag({ userEvent }: PlayStep, target: HTMLElement, goal: Spot) {
  const start = readMiddle(target)

  function readCoords({ x, y }: Spot) {
    return {
      clientX: x,
      clientY: y,
      pageX: x + window.scrollX,
      pageY: y + window.scrollY,
    }
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target, coords: readCoords(start) },
    { target, coords: readCoords({ x: start.x + 8, y: start.y + 8 }) },
    { target, coords: readCoords(goal) },
    { keys: '[/MouseLeft]', target, coords: readCoords(goal) },
  ])
}

async function isDraggedThereAndBack(step: PlayStep) {
  const { canvas } = step
  const slip = await canvas.findByRole('button', {
    name: `${INVOICES}, 45 min`,
  })
  const tray = readMiddle(slip)
  const review = canvas.getByRole('button', { name: /^Review with/ })

  await drag(step, slip, readMiddle(review))

  const landed = await canvas.findByRole('button', {
    name: /^Send the March invoices, 1\d:\d\d – /,
  })

  await drag(step, landed, tray)

  await expect(
    await canvas.findByRole('button', { name: `${INVOICES}, 45 min` }),
  ).toBeVisible()
}

// A browser takes the event out of the hand when its place in the page changes.
async function passesAnotherOnItsWay({ canvas, userEvent }: PlayStep) {
  const review = await canvas.findByRole('button', { name: /^Review with/ })
  const team = canvas.getByRole('button', { name: /^Team call/ })
  const start = readMiddle(review)
  const goal = readMiddle(team)

  function readCoords({ x, y }: Spot) {
    return { clientX: x, clientY: y, pageX: x, pageY: y }
  }

  review.focus()
  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: review, coords: readCoords(start) },
    { target: review, coords: readCoords({ x: start.x, y: goal.y - 20 }) },
  ])

  await expect(review).toHaveFocus()
  await expect(review).toHaveAccessibleName(/^Review with Inês, 9:00/)

  await userEvent.pointer([
    { target: review, coords: readCoords({ x: start.x, y: start.y + 80 }) },
    {
      keys: '[/MouseLeft]',
      target: review,
      coords: readCoords({ x: start.x, y: start.y + 80 }),
    },
  ])

  await expect(review).toHaveAccessibleName('Review with Inês, 12:00 – 13:00')
}

async function isPlacedWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const slip = await canvas.findByRole('button', {
    name: `${INVOICES}, 45 min`,
  })

  slip.focus()
  await userEvent.keyboard('{Enter}')

  const hour = await canvas.findByRole('slider', {
    name: `Pick an hour for ${INVOICES}`,
  })

  await expect(hour).toHaveFocus()
  await expect(hour).toHaveAttribute('aria-valuetext', '10:00 – 10:45')

  await userEvent.keyboard('{ArrowDown}{Enter}')

  const landed = await canvas.findByRole('button', {
    name: `${INVOICES}, 10:15 – 11:00`,
  })

  await expect(landed).toHaveFocus()

  await userEvent.keyboard('{Enter}')
  await canvas.findByRole('slider', { name: `Pick an hour for ${INVOICES}` })
  await userEvent.keyboard('{Delete}')

  await expect(
    await canvas.findByRole('button', { name: `${INVOICES}, 45 min` }),
  ).toHaveFocus()
}

const reportChange = fn()

function showAppWithoutAnswer() {
  return (
    <TaskToHour
      onTaskChange={reportChange}
      tasks={[{ id: 'bank', title: 'Bank', minutes: 30 }]}
    />
  )
}

async function staysWhenTheAppSaysNo({ canvas, userEvent }: PlayStep) {
  reportChange.mockClear()

  // The list takes its place beside the day once the width is known.
  await waitFor(function isMeasured() {
    return expect(
      canvas.getByRole('button', { name: 'Bank, 30 min' }),
    ).toBeVisible()
  })

  canvas.getByRole('button', { name: 'Bank, 30 min' }).focus()
  await userEvent.keyboard('{Enter}')
  await canvas.findByRole('slider', { name: 'Pick an hour for Bank' })
  await userEvent.keyboard('{Enter}')

  await expect(reportChange).toHaveBeenCalledExactlyOnceWith({
    id: 'bank',
    title: 'Bank',
    minutes: 30,
    from: 480,
  })
  await expect(
    await canvas.findByRole('button', { name: 'Bank, 30 min' }),
  ).toBeVisible()
}

export const DraggedThereAndBack: Story = { play: isDraggedThereAndBack }

export const PassingAnother: Story = { play: passesAnotherOnItsWay }

export const PlacedWithTheKeyboard: Story = { play: isPlacedWithTheKeyboard }

export const TheAppSaysNo: Story = {
  render: showAppWithoutAnswer,
  play: staysWhenTheAppSaysNo,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { type HourTask, TaskToHour } from 'touchmade/task-to-hour'

import { TaskToHourShowcase } from '@/examples/dates-and-times/task-to-hour-showcase'
import { waitForFrame } from '@/stories/steps/wait'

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

function readCoords({ x, y }: Spot) {
  return {
    clientX: x,
    clientY: y,
    pageX: x + window.scrollX,
    pageY: y + window.scrollY,
  }
}

async function findMeasured({ canvas }: PlayStep, name: string | RegExp) {
  await waitFor(function isMeasured() {
    return expect(canvas.getByRole('button', { name })).toBeVisible()
  })

  return canvas.getByRole('button', { name })
}

async function isLetGoWithoutMoving(step: PlayStep) {
  reportChange.mockClear()

  for (const name of ['Late, 17:00 – 19:00', 'Early, 9:07 – 9:37']) {
    const event = await findMeasured(step, name)
    const start = readMiddle(event)

    await step.userEvent.pointer([
      { keys: '[MouseLeft>]', target: event, coords: readCoords(start) },
      {
        target: event,
        coords: readCoords({ x: start.x + 20, y: start.y }),
      },
      {
        keys: '[/MouseLeft]',
        target: event,
        coords: readCoords(start),
      },
    ])

    await findMeasured(step, name)
  }

  await expect(reportChange).not.toHaveBeenCalled()
}

function showOddHours() {
  return (
    <TaskToHour
      onTaskChange={reportChange}
      tasks={[
        { id: 'late', title: 'Late', minutes: 120, from: 1020 },
        { id: 'early', title: 'Early', minutes: 30, from: 547 },
      ]}
    />
  )
}

// The mouse lets go over the day, so the slip never hears of a click.
async function isPressedAfterADrag(step: PlayStep) {
  const { canvas, userEvent } = step
  const slip = await findMeasured(step, `${INVOICES}, 45 min`)
  const review = canvas.getByRole('button', { name: /^Review with/ })
  const start = readMiddle(slip)
  const goal = readMiddle(review)

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: slip, coords: readCoords(start) },
    { target: slip, coords: readCoords({ x: start.x, y: start.y + 20 }) },
    { target: review, coords: readCoords(goal) },
    { keys: '[/MouseLeft]', target: review, coords: readCoords(goal) },
  ])
  await findMeasured(step, /^Send the March invoices, 1\d:/)

  canvas.getByRole('button', { name: 'Call the dentist, 15 min' }).focus()
  await userEvent.keyboard('{Enter}')

  await expect(
    await canvas.findByRole('slider', {
      name: 'Pick an hour for Call the dentist',
    }),
  ).toHaveFocus()
}

const reportLift = fn()
const BANK: HourTask = { id: 'bank', title: 'Bank', minutes: 30 }

function PlanningApp() {
  const [from, setFrom] = useState<number | null>(null)

  function planAtTwo() {
    setFrom(840)
  }

  function takeOff() {
    setFrom(null)
  }

  function saveTask(task: HourTask) {
    setFrom(task.from ?? null)
  }

  return (
    <View>
      <Pressable accessibilityRole="button" onPress={planAtTwo}>
        <Text>Plan at two</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={takeOff}>
        <Text>Take off</Text>
      </Pressable>
      <TaskToHour
        onLiftedChange={reportLift}
        onTaskChange={saveTask}
        tasks={[{ ...BANK, from }]}
      />
    </View>
  )
}

function showPlanningApp() {
  return <PlanningApp />
}

async function isPlannedByTheAppWhileCarried(step: PlayStep) {
  const { canvas, userEvent } = step

  reportLift.mockClear()

  const slip = await findMeasured(step, 'Bank, 30 min')
  const start = readMiddle(slip)

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: slip, coords: readCoords(start) },
    { target: slip, coords: readCoords({ x: start.x, y: start.y + 10 }) },
    { target: slip, coords: readCoords({ x: start.x, y: start.y + 20 }) },
  ])
  await waitFor(function isTold() {
    return expect(reportLift).toHaveBeenLastCalledWith(true)
  })

  // The release never comes: the slip it would go to has left the page.
  canvas.getByRole('button', { name: 'Plan at two' }).click()

  await waitFor(function isOver() {
    return expect(reportLift).toHaveBeenLastCalledWith(false)
  })
  await findMeasured(step, 'Bank, 14:00 – 14:30')
  await waitFor(function hasLanded() {
    return expect(canvas.getAllByText('Bank')).toHaveLength(1)
  })
}

async function leavesTheFocusAlone(step: PlayStep) {
  const { canvas, userEvent } = step
  const slip = await findMeasured(step, 'Bank, 30 min')

  slip.focus()
  await userEvent.keyboard('{Enter}')
  await canvas.findByRole('slider', { name: 'Pick an hour for Bank' })
  await userEvent.keyboard('{Enter}')

  await waitFor(function hasLanded() {
    return expect(
      canvas.getByRole('button', { name: /^Bank, 8/ }),
    ).toHaveFocus()
  })

  const takeOff = canvas.getByRole('button', { name: 'Take off' })

  takeOff.focus()
  takeOff.click()

  await findMeasured(step, 'Bank, 30 min')
  await expect(takeOff).toHaveFocus()
}

function findDayScroller(event: HTMLElement): HTMLElement {
  let parent = event.parentElement

  while (parent != null && parent.scrollHeight <= parent.clientHeight + 100) {
    parent = parent.parentElement
  }

  if (parent == null) {
    throw new Error('The day does not scroll.')
  }

  return parent
}

function showDayThatScrolls() {
  return (
    <TaskToHour
      dayHeight={300}
      defaultTasks={[BANK, { id: 'gym', title: 'Gym', minutes: 60, from: 600 }]}
      style={storyLooks.narrow}
    />
  )
}

async function scrollsBothWays(step: PlayStep) {
  const { canvas, userEvent } = step
  const slip = await findMeasured(step, 'Bank, 30 min')
  const day = findDayScroller(canvas.getByRole('button', { name: /^Gym/ }))
  const start = readMiddle(slip)
  const { left, top, bottom } = day.getBoundingClientRect()
  const across = left + 150

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: slip, coords: readCoords(start) },
    { target: slip, coords: readCoords({ x: across, y: top + 150 }) },
    { target: slip, coords: readCoords({ x: across, y: bottom - 5 }) },
  ])
  await waitFor(function isLater() {
    return expect(day.scrollTop).toBeGreaterThan(200)
  })

  await userEvent.pointer([
    { target: slip, coords: readCoords({ x: across, y: top + 5 }) },
  ])
  await waitFor(function isEarlier() {
    return expect(day.scrollTop).toBe(0)
  })

  await userEvent.pointer([
    { keys: '[/MouseLeft]', target: slip, coords: readCoords(start) },
  ])
}

async function restsWhileOverTheTray(step: PlayStep) {
  const { canvas, userEvent } = step
  const slip = await findMeasured(step, 'Bank, 30 min')
  const gym = canvas.getByRole('button', { name: /^Gym/ })
  const day = findDayScroller(gym)

  day.scrollTop = 120
  await waitFor(function hasScrolled() {
    return expect(day.scrollTop).toBe(120)
  })

  const start = readMiddle(gym)
  const tray = readMiddle(slip)

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: gym, coords: readCoords(start) },
    { target: gym, coords: readCoords({ x: start.x, y: start.y - 5 }) },
    { target: gym, coords: readCoords(tray) },
  ])

  const scrolledOverTray = day.scrollTop

  await waitForFrames(20)
  await expect(day.scrollTop).toBe(scrolledOverTray)

  await userEvent.pointer([
    { keys: '[/MouseLeft]', target: gym, coords: readCoords(tray) },
  ])
  await findMeasured(step, 'Gym, 1 h')
}

async function waitForFrames(count: number) {
  if (count == 0) {
    return
  }

  await waitForFrame()
  await waitForFrames(count - 1)
}

const storyLooks = StyleSheet.create({
  narrow: {
    width: 340,
  },
})

const hebrewTasks: HourTask[] = [
  { id: 'bank', title: 'בנק', minutes: 30 },
  { id: 'gift', title: 'מתנה', minutes: 30 },
  { id: 'swim', title: 'שחייה', minutes: 30 },
  { id: 'dinner', title: 'ארוחה', minutes: 60, from: 600 },
]

function showRightToLeft() {
  return (
    <View style={storyLooks.narrow}>
      <DirectionProvider direction="rtl" entrance="none">
        <TaskToHour defaultTasks={hebrewTasks} />
      </DirectionProvider>
    </View>
  )
}

async function showsTheOpenPlaceInTheTray(step: PlayStep) {
  const dinner = await findMeasured(step, /^ארוחה/)
  const tray = readMiddle(step.canvas.getByRole('button', { name: /^בנק/ }))

  await step.userEvent.click(dinner)

  const openPlace = await step.canvas.findByRole('button', {
    name: 'Back to the list',
  })

  await waitFor(function isInSight() {
    const place = readMiddle(openPlace)

    // Before the tray scrolls, the open place is three slips away.
    return expect(Math.abs(place.x - tray.x)).toBeLessThan(200)
  })
}

export const LetGoWithoutMoving: Story = {
  render: showOddHours,
  play: isLetGoWithoutMoving,
}

export const PressedAfterADrag: Story = { play: isPressedAfterADrag }

export const PlannedByTheAppWhileCarried: Story = {
  render: showPlanningApp,
  play: isPlannedByTheAppWhileCarried,
}

export const FocusStaysAfterLanding: Story = {
  render: showPlanningApp,
  play: leavesTheFocusAlone,
}

export const DayScrollsBothWays: Story = {
  render: showDayThatScrolls,
  play: scrollsBothWays,
}

export const DayRestsWhileOverTheTray: Story = {
  render: showDayThatScrolls,
  play: restsWhileOverTheTray,
}

export const OpenPlaceFromRightToLeft: Story = {
  render: showRightToLeft,
  play: showsTheOpenPlaceInTheTray,
}

export const DraggedThereAndBack: Story = { play: isDraggedThereAndBack }

export const PassingAnother: Story = { play: passesAnotherOnItsWay }

export const PlacedWithTheKeyboard: Story = { play: isPlacedWithTheKeyboard }

export const TheAppSaysNo: Story = {
  render: showAppWithoutAnswer,
  play: staysWhenTheAppSaysNo,
}

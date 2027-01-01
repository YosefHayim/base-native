import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { expect, fn } from 'storybook/test'
import { Button } from 'touchmade/button'
import { DashboardScreen } from 'touchmade/dashboard-screen'

import copy from '@/copy/dashboard-screen.json'
import { listStudioParts } from '@/examples/screens/dashboard-screen-studio'

const meta = {
  title: 'Dashboard screen',
  component: DashboardScreen,
  args: {
    greeting: copy.greeting,
    parts: listStudioParts('tasks'),
    updatedAt: copy.updatedAt,
    onTaskDone: fn(),
  },
} satisfies Meta<typeof DashboardScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const retryNumbers = fn()

async function finishTheDay({ canvas, userEvent, args }: PlayStep) {
  await expect(canvas.getByText('4 things need you today')).toBeVisible()

  // The late one leads, although the app put it third.
  await userEvent.click(canvas.getByRole('button', { name: 'Done' }))
  await expect(args.onTaskDone).toHaveBeenCalledWith('rent', true)
  await expect(await canvas.findByText('3 things need you today')).toBeVisible()

  for (const title of ['Load kiln 2', 'Answer Daniel Roth', 'Order clay']) {
    await expect(canvas.queryByRole('checkbox', { name: title })).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Done' }))
  }

  await expect(
    await canvas.findByText("That's everything for today"),
  ).toBeVisible()

  // Everything finished is folded into one line, and can be taken back there.
  await expect(canvas.queryByRole('checkbox')).toBeNull()
  await userEvent.click(canvas.getByRole('button', { name: '4 done' }))

  await userEvent.click(canvas.getByRole('checkbox', { name: 'Order clay' }))
  await expect(args.onTaskDone).toHaveBeenLastCalledWith('clay', false)
  await expect(await canvas.findByText('1 thing needs you today')).toBeVisible()
}

async function takeTheTickBack({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('checkbox', { name: 'Load kiln 2' }))
  await expect(await canvas.findByText(copy.taskNotSaved)).toBeVisible()
  await expect(
    canvas.getByRole('checkbox', { name: 'Load kiln 2', checked: false }),
  ).toBeVisible()
  await expect(canvas.getByText('4 things need you today')).toBeVisible()
}

async function openSales({ canvas, userEvent }: PlayStep) {
  await expect(canvas.queryByRole('slider')).toBeNull()
  await userEvent.click(
    canvas.getByRole('button', {
      name: 'Sales, last 7 days, €2,870, 15% more than before',
    }),
  )
  await expect(await canvas.findByRole('slider')).toBeVisible()
  await userEvent.click(canvas.getByRole('radio', { name: '12 months' }))
  await expect(
    await canvas.findByRole('button', {
      name: 'Sales, last 12 months, €104,000, 9% more than before',
      expanded: true,
    }),
  ).toBeVisible()
}

async function tryOnePartAgain({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText("Today didn't load")).toBeVisible()
  await expect(canvas.getByText('Pay the rent')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
  await expect(retryNumbers).toHaveBeenCalledOnce()
}

async function stayHonestWithoutTasks({ canvas }: PlayStep) {
  await expect(canvas.getByText("To do didn't load")).toBeVisible()
  await expect(canvas.queryByText('Nothing needs you today')).toBeNull()
}

interface SharedListProps {
  onTaskDone: (taskId: string, isDone: boolean) => void
}

// Somebody else works on the same list.
function SharedList({ onTaskDone }: SharedListProps) {
  const [isKilnDone, setIsKilnDone] = useState(false)

  function saveTask(taskId: string, isDone: boolean) {
    onTaskDone(taskId, isDone)
    setIsKilnDone(isDone)
  }

  return (
    <>
      <DashboardScreen
        greeting={copy.greeting}
        parts={[
          {
            kind: 'numbers',
            id: 'today',
            numbers: [
              {
                id: 'guests',
                label: 'Guests today',
                amount: '14',
                change: { line: '2 more than last Tuesday', trend: 'up' },
                onPress: retryNumbers,
              },
            ],
          },
          {
            kind: 'tasks',
            id: 'tasks',
            title: 'To do',
            tasks: [
              { id: 'kiln', title: 'Load kiln 2', done: isKilnDone },
              { id: 'clay', title: 'Order clay' },
            ],
          },
        ]}
        onTaskDone={saveTask}
      />
      <Button
        label="Daniel opens it again"
        onPress={function openTheTaskAgain() {
          setIsKilnDone(false)
        }}
      />
    </>
  )
}

async function hearFromSomebodyElse({ canvas, userEvent, args }: PlayStep) {
  await expect(
    canvas.getByRole('button', {
      name: 'Guests today, 14, 2 more than last Tuesday',
    }),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('checkbox', { name: 'Load kiln 2' }))
  await expect(args.onTaskDone).toHaveBeenCalledWith('kiln', true)
  await canvas.findByRole('checkbox', { name: 'Load kiln 2', checked: true })

  await userEvent.click(
    canvas.getByRole('button', { name: 'Daniel opens it again' }),
  )
  await canvas.findByRole('checkbox', { name: 'Load kiln 2', checked: false })
  await expect(canvas.getByText('2 things need you today')).toBeVisible()
}

export const SharedWithOthers: Story = {
  render: function showSharedList({ onTaskDone }) {
    return (
      <SharedList
        onTaskDone={function reportTask(taskId, isDone) {
          onTaskDone?.(taskId, isDone)
        }}
      />
    )
  },
  play: hearFromSomebodyElse,
}

export const TheWholeDay: Story = {
  play: finishTheDay,
}

export const NotSaved: Story = {
  args: {
    onTaskDone: fn(async function refuse() {
      return { message: copy.taskNotSaved }
    }),
  },
  play: takeTheTickBack,
}

export const OpensInPlace: Story = {
  args: { parts: listStudioParts('guests') },
  play: openSales,
}

export const OnePartFailed: Story = {
  args: {
    parts: [
      ...listStudioParts('tasks').slice(0, 1),
      {
        kind: 'numbers',
        id: 'today',
        title: 'Today',
        numbers: [],
        state: 'failed',
        onRetry: retryNumbers,
      },
    ],
  },
  play: tryOnePartAgain,
}

export const TasksMissing: Story = {
  args: {
    parts: [
      {
        kind: 'tasks',
        id: 'tasks',
        title: 'To do',
        tasks: [],
        state: 'failed',
      },
    ],
  },
  play: stayHonestWithoutTasks,
}

export const Offline: Story = {
  args: { parts: listStudioParts('guests'), offline: true },
}

export const FirstDay: Story = {
  args: { parts: [], onStart: fn() },
}

import type { Meta, StoryObj } from '@storybook/react-native'
import {
  ProjectTimeline,
  type TimelineTask,
} from 'base-native/project-timeline'
import { useState } from 'react'
import { Button, View } from 'react-native'
import { expect } from 'storybook/test'

import { ProjectTimelineShowcase } from '@/pages/project-timeline-showcase'
import {
  earlyTasks,
  shopTasks,
  shopToday,
} from '@/pages/project-timeline-tasks'

const meta = {
  title: 'Project timeline',
  component: ProjectTimelineShowcase,
} satisfies Meta<typeof ProjectTimelineShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const WEEK_WIDTH = 98

function waitForFrame() {
  return new Promise(function resolveLater(resolve) {
    requestAnimationFrame(resolve)
  })
}

async function waitForDrawing() {
  await waitForFrame()
  await waitForFrame()
}

function describeDrag(target: HTMLElement, movedRight: number) {
  const place = target.getBoundingClientRect()
  const down = place.top + place.height / 2
  const start = place.left + 12

  function readSpot(across: number) {
    return { clientX: across, pageX: across, clientY: down, pageY: down }
  }

  return [
    { keys: '[MouseLeft>]', target, coords: readSpot(start) },
    { target, coords: readSpot(start + movedRight / 2) },
    { target, coords: readSpot(start + movedRight) },
    {
      keys: '[/MouseLeft]',
      target,
      coords: readSpot(start + movedRight),
    },
  ]
}

async function movesATaskAndTheOnesBehindIt({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()

  const floor = canvas.getByRole('button', { name: /^New floor/ })
  const paint = canvas.getByRole('button', { name: /^Paint the walls/ })

  await userEvent.pointer(describeDrag(floor, WEEK_WIDTH))

  await expect(floor).toHaveAccessibleName(/Mar 15 – Mar 20 · 6 days/)
  await expect(paint).toHaveAccessibleName(/6 days too early/)

  await userEvent.click(canvas.getByRole('button', { name: 'Move too' }))
  await expect(paint).toHaveAccessibleName(/Mar 21 – Mar 25/)
  await expect(canvas.queryByText(/too early/)).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
  await expect(floor).toHaveAccessibleName(/Mar 8 – Mar 13/)
  await expect(paint).toHaveAccessibleName(/Mar 15 – Mar 19/)
}

async function movesWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()

  const invitations = canvas.getByRole('button', { name: /^Invitations/ })

  invitations.focus()
  await userEvent.keyboard('{ArrowRight>2/}')
  await expect(invitations).toHaveAccessibleName(/Mar 12 – Mar 26/)
  await expect(invitations).toHaveFocus()

  await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift}')
  await expect(invitations).toHaveAccessibleName(/Mar 12 – Mar 25 · 14 days/)

  await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
  await expect(invitations).toHaveAccessibleName(/Mar 10 – Mar 24/)
}

async function changesTheZoom({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()

  const floor = canvas.getByRole('button', { name: /^New floor/ })
  const widthInWeeks = floor.getBoundingClientRect().width

  await userEvent.click(canvas.getByRole('tab', { name: 'Days' }))
  await waitForDrawing()
  await expect(floor.getBoundingClientRect().width).toBeGreaterThan(
    widthInWeeks,
  )
}

function showEarlyTasks() {
  return <ProjectTimeline defaultTasks={earlyTasks} />
}

async function saysWhatIsTooEarly({ canvas }: PlayStep) {
  await waitForDrawing()
  await expect(canvas.getByText('5 days too early')).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: /^Photos for the shop, / }),
  ).toHaveAccessibleName(/Waits for Mix the glaze, 5 days too early/)
}

function showReadOnly() {
  return <ProjectTimeline tasks={earlyTasks} />
}

async function staysWhereItIs({ canvas }: PlayStep) {
  await waitForDrawing()
  await expect(
    canvas.queryByRole('button', { name: /^Mix the glaze/ }),
  ).toBeNull()
}

function TimelineOfApp() {
  const [tasks, setTasks] = useState<readonly TimelineTask[]>(shopTasks)

  function renameFloor() {
    setTasks(function renameTasks(currentTasks) {
      return currentTasks.map(function renameTask(task) {
        if (task.title == 'New floor') {
          return { ...task, title: 'Oak floor' }
        }

        return task
      })
    })
  }

  return (
    <View>
      <ProjectTimeline now={shopToday} onTasksChange={setTasks} tasks={tasks} />
      <Button onPress={renameFloor} title="Rename" />
    </View>
  )
}

function showTimelineOfApp() {
  return <TimelineOfApp />
}

async function undoKeepsANewTitle({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()

  const floor = canvas.getByRole('button', { name: /^New floor/ })

  floor.focus()
  await userEvent.keyboard('{ArrowRight}')
  await userEvent.click(canvas.getByRole('button', { name: 'Rename' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))

  await expect(
    canvas.getByRole('button', { name: /^Oak floor/ }),
  ).toHaveAccessibleName(/Mar 8 – Mar 13/)
}

export const UndoKeepsTheTitle: Story = {
  render: showTimelineOfApp,
  play: undoKeepsANewTitle,
}

export const MovedWithItsFollowers: Story = {
  play: movesATaskAndTheOnesBehindIt,
}

export const MovedByKeyboard: Story = { play: movesWithTheKeyboard }

export const Zoomed: Story = { play: changesTheZoom }

export const TooEarly: Story = {
  render: showEarlyTasks,
  play: saysWhatIsTooEarly,
}

export const OnlyToRead: Story = {
  render: showReadOnly,
  play: staysWhereItIs,
}

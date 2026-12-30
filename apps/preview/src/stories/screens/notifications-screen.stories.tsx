import type { Meta, StoryObj } from '@storybook/react-native'
import { type ComponentProps, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { NotificationsScreen } from 'touchmade/notifications-screen'

import copy from '@/copy/notifications-screen.json'
import {
  exampleKinds,
  exampleNotifications,
  exampleNow,
  readNotifications,
} from '@/docs/example-apps/notifications-example'

const { shift, bowls, cool } = copy.notifications

const PULL_START = -12
const PULL_DISTANCE = -130

async function acceptAnswer() {}

async function loseConnection() {
  throw new Error('No connection')
}

const meta: Meta<typeof NotificationsScreen> = {
  title: 'Notifications screen',
  component: NotificationsScreen,
  args: {
    kinds: exampleKinds,
    notifications: exampleNotifications,
    now: exampleNow,
    onAnswer: fn(acceptAnswer),
    onOpen: fn(),
    onReadChange: fn(),
    onRemove: fn(),
    onUndoRemove: fn(),
  },
  decorators: [
    function standOnAPhone(Story) {
      return (
        <View style={styles.phone}>
          <Story />
        </View>
      )
    },
  ],
}

const styles = StyleSheet.create({
  phone: {
    width: 360,
    height: 720,
  },
})

export default meta

type Story = StoryObj<typeof NotificationsScreen>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function press({ canvas, userEvent }: PlayStep, name: string) {
  const button = await canvas.findByRole('button', { name })

  await userEvent.click(button)
}

// The app keeps the answer, and the row shows what the app kept.
function NotificationsThatKeepAnswers(
  props: ComponentProps<typeof NotificationsScreen>,
) {
  const [notifications, setNotifications] = useState(props.notifications)

  async function keepAnswer(notificationId: string, actionId: string) {
    await props.onAnswer?.(notificationId, actionId)

    setNotifications(
      notifications.map(function addAnswer(notification) {
        if (notification.id != notificationId) {
          return notification
        }

        return { ...notification, answer: actionId, read: true }
      }),
    )
  }

  return (
    <NotificationsScreen
      {...props}
      notifications={notifications}
      onAnswer={keepAnswer}
    />
  )
}

async function answerInTheRow(step: PlayStep) {
  await press(step, shift.yes)
  await step.canvas.findByText(shift.yesAnswered)

  await expect(step.args.onAnswer).toHaveBeenCalledTimes(1)
  await expect(step.args.onAnswer).toHaveBeenCalledWith('shift', 'yes')
  // Answering is not opening.
  await expect(step.args.onOpen).not.toHaveBeenCalled()
}

async function answerAgainAfterAFailure(step: PlayStep) {
  await press(step, shift.yes)
  await step.canvas.findByText("Your answer didn't go through. Try again.")

  await press(step, shift.no)
  await expect(step.args.onAnswer).toHaveBeenLastCalledWith('shift', 'no')
}

async function markAllAndTakeItBack(step: PlayStep) {
  await press(step, 'Mark all read')
  await step.canvas.findByText('4 marked as read')
  await press(step, 'Undo')

  const unreadIds = ['shift', 'bowls', 'cool', 'comment']

  await expect(step.args.onReadChange).toHaveBeenNthCalledWith(
    1,
    unreadIds,
    true,
  )
  await expect(step.args.onReadChange).toHaveBeenNthCalledWith(
    2,
    unreadIds,
    false,
  )
}

async function pullToRead({ args, canvas, userEvent }: PlayStep) {
  const row = await canvas.findByText(bowls.title)

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: row, coords: readSpot(row, 0) },
    { target: row, coords: readSpot(row, PULL_START) },
    { target: row, coords: readSpot(row, PULL_DISTANCE) },
    { keys: '[/MouseLeft]', target: row, coords: readSpot(row, PULL_DISTANCE) },
  ])

  await expect(args.onReadChange).toHaveBeenCalledExactlyOnceWith(
    ['bowls'],
    true,
  )
  await expect(args.onOpen).not.toHaveBeenCalled()
}

// In Hebrew and Arabic the row is pulled the other way, so to the left.
function readSpot(row: HTMLElement, movedX: number) {
  const { left, top, width, height } = row.getBoundingClientRect()
  const across = left + width / 2 + movedX
  const down = top + height / 2

  return { clientX: across, pageX: across, clientY: down, pageY: down }
}

// Nobody has to pull: a mouse and the keys find the same buttons.
async function removeWithTheThreeDots(step: PlayStep) {
  const { canvas, userEvent } = step
  const threeDots = await canvas.findByRole('button', {
    name: `More for: ${bowls.title}`,
  })

  threeDots.focus()
  await userEvent.keyboard('{Enter}')
  await press(step, 'Remove')

  await waitFor(function isRemoved() {
    return expect(step.args.onRemove).toHaveBeenCalledExactlyOnceWith('bowls')
  })
}

async function showOnlyTheKiln(step: PlayStep) {
  const { canvas, userEvent } = step
  const kiln = await canvas.findByRole('radio', { name: copy.kinds.kiln })

  await userEvent.click(kiln)

  await expect(kiln).toBeChecked()
  await expect(await canvas.findByText(cool.title)).toBeVisible()
  await expect(canvas.queryByText(bowls.title)).toBeNull()
}

async function goBackToAll(step: PlayStep) {
  await step.canvas.findByText('You have read everything')
  await press(step, 'Show all')
  await expect(await step.canvas.findByText(bowls.title)).toBeVisible()
}

async function keepAnswersForLater({ canvas }: PlayStep) {
  const answer = await canvas.findByRole('button', { name: shift.yes })

  await expect(answer).toBeDisabled()
  await expect(canvas.getByText(bowls.title)).toBeVisible()
}

export const AnswerInTheRow: Story = {
  render: function KeepAnswers(props) {
    return <NotificationsThatKeepAnswers {...props} />
  },
  play: answerInTheRow,
}

export const AnswerFails: Story = {
  args: { onAnswer: fn(loseConnection) },
  play: answerAgainAfterAFailure,
}

export const MarkAllWithAWayBack: Story = { play: markAllAndTakeItBack }

export const RemoveWithoutPulling: Story = { play: removeWithTheThreeDots }

export const RightToLeft: Story = {
  render: function showRightToLeft(props) {
    return (
      <DirectionProvider direction="rtl" style={styles.phone}>
        <NotificationsScreen {...props} />
      </DirectionProvider>
    )
  },
  play: pullToRead,
}

export const OneKind: Story = { play: showOnlyTheKiln }

export const NothingUnread: Story = {
  args: { defaultFilter: 'unread', notifications: readNotifications },
  play: goBackToAll,
}

export const Offline: Story = {
  args: { status: 'offline' },
  play: keepAnswersForLater,
}

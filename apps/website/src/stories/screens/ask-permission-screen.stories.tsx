import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn } from 'storybook/test'
import { AskPermissionScreen } from 'touchmade/ask-permission-screen'
import { Icon } from 'touchmade/icon'
import { NotificationWeek } from 'touchmade/notification-week'

import copy from '@/copy/ask-permission-screen.json'
import { waitForever } from '@/stories/steps/wait'

const { title, line, caption, week, settingsSteps } = copy.notifications

const meta = {
  title: 'Ask permission screen',
  component: AskPermissionScreen,
  args: {
    permission: 'notifications',
    title,
    line,
    example: (
      <NotificationWeek
        appSign={<Icon height={24} name="flame" width={24} />}
        caption={caption}
        notifications={week}
      />
    ),
    onAllow: fn(),
    onLater: fn(),
    onOpenSettings: fn(),
    onGoWithout: fn(),
  },
} satisfies Meta<typeof AskPermissionScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function seeTheWeekAndGoOn({ canvas, userEvent, args }: PlayStep) {
  const lastNotification = await canvas.findByText(
    'Glaze firing is done',
    {},
    { timeout: 5000 },
  )

  await expect(lastNotification).toBeInTheDocument()
  await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))
  await expect(args.onAllow).toHaveBeenCalledTimes(1)
}

async function sayNotNow({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Not now' }))
  await expect(args.onLater).toHaveBeenCalledTimes(1)
  await expect(args.onAllow).not.toHaveBeenCalled()
}

async function pressTwiceWhileWaiting({ canvas, userEvent, args }: PlayStep) {
  const goOn = canvas.getByRole('button', { name: 'Continue' })

  await userEvent.click(goOn)
  await expect(goOn).toBeDisabled()
  await expect(args.onAllow).toHaveBeenCalledTimes(1)
}

async function hearNothingFromThePhone({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))
  await expect(
    await canvas.findByText("Your phone didn't ask. Try again."),
  ).toBeVisible()
}

async function openTheSettings({ canvas, userEvent, args }: PlayStep) {
  await expect(canvas.getByText('Allow notifications')).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Continue' })).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Open Settings' }))
  await expect(args.onOpenSettings).toHaveBeenCalledTimes(1)

  await userEvent.click(
    canvas.getByRole('button', { name: 'Go on without it' }),
  )
  await expect(args.onGoWithout).toHaveBeenCalledTimes(1)
}

async function findOnlyOneButton({ canvas }: PlayStep) {
  const buttons = canvas.getAllByRole('button')

  await expect(buttons).toHaveLength(1)
  await expect(buttons[0]).toHaveAccessibleName('Continue')
}

export const SayingYes: Story = {
  play: seeTheWeekAndGoOn,
}

export const NotNow: Story = {
  play: sayNotNow,
}

export const Waiting: Story = {
  args: {
    onAllow: fn(async function neverAnswer() {
      await waitForever()
    }),
  },
  play: pressTwiceWhileWaiting,
}

export const NoAnswer: Story = {
  args: {
    onAllow: fn(async function fail() {
      throw new Error('No answer')
    }),
  },
  play: hearNothingFromThePhone,
}

export const AskingForTheLocation: Story = {
  render: function askForTheLocation({ onAllow, onGoWithout }) {
    return (
      <AskPermissionScreen
        line={copy.location.line}
        permission="location"
        title={copy.location.title}
        onAllow={onAllow}
        onGoWithout={onGoWithout}
      />
    )
  },
  play: findOnlyOneButton,
}

export const SaidNoBefore: Story = {
  args: { blocked: true, settingsSteps },
  play: openTheSettings,
}

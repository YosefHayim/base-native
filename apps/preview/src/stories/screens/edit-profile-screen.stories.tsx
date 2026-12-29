import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn } from 'storybook/test'
import { EditProfileScreen } from 'touchmade/edit-profile-screen'

import copy from '@/copy/edit-profile-screen.json'
import { waitForever } from '@/stories/steps/wait'

async function checkUserName(userName: string) {
  return {
    isFree: copy.takenUserNames.includes(userName) == false,
    ideas: copy.ideas,
  }
}

const meta = {
  title: 'Edit profile screen',
  component: EditProfileScreen,
  args: {
    defaultProfile: copy.profile,
    onBack: fn(),
    onCheckUserName: fn(checkUserName),
    onChoosePicture: fn(),
    onSave: fn(),
  },
} satisfies Meta<typeof EditProfileScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function takeAFreeIdea({ canvas, userEvent, args }: PlayStep) {
  const userName = canvas.getByLabelText('User name')

  await userEvent.clear(userName)
  await userEvent.type(userName, copy.typedUserName)
  await expect(userName).toHaveValue('noa.levi')
  await expect(await canvas.findByText('noa.levi is taken')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
  await expect(args.onSave).not.toHaveBeenCalled()

  await userEvent.click(canvas.getByRole('button', { name: 'noa.pots' }))
  await expect(
    await canvas.findByText('noa.pots is yours if you want it'),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
  await expect(args.onSave).toHaveBeenCalledExactlyOnceWith({
    ...copy.profile,
    userName: 'noa.pots',
  })
}

async function leaveWithChanges({ canvas, userEvent, args }: PlayStep) {
  const back = canvas.getByRole('button', { name: 'Back' })

  await userEvent.type(canvas.getByLabelText('Name'), ' Berg')
  await userEvent.click(back)
  await expect(args.onBack).not.toHaveBeenCalled()
  await expect(canvas.getByText("You haven't saved your changes")).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: 'Leave without saving' }),
  )
  await expect(args.onBack).toHaveBeenCalledOnce()
}

async function leaveWithoutChanges({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Back' }))
  await expect(args.onBack).toHaveBeenCalledOnce()
}

async function writeTooMuch({ canvas, userEvent, args }: PlayStep) {
  const about = canvas.getByLabelText('About you')

  await userEvent.clear(about)
  await userEvent.type(about, copy.longAbout)
  await expect(about).toHaveValue(copy.longAbout)

  await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
  await expect(canvas.getByText('Make this a little shorter')).toBeVisible()
  await expect(about).toHaveFocus()
  await expect(args.onSave).not.toHaveBeenCalled()
}

async function finishANewProfile({ canvas, userEvent, args }: PlayStep) {
  const name = canvas.getByLabelText('Name')

  await userEvent.click(canvas.getByRole('button', { name: 'Done' }))
  await expect(canvas.getByText('Type your name')).toBeVisible()
  await expect(name).toHaveFocus()

  await userEvent.type(name, 'Tom Whitfield{Enter}')
  await expect(canvas.getByLabelText('User name')).toHaveValue('tom.whitfield')

  await userEvent.click(canvas.getByRole('button', { name: 'Done' }))
  await expect(args.onSave).toHaveBeenCalledExactlyOnceWith({
    name: 'Tom Whitfield',
    userName: 'tom.whitfield',
    about: '',
  })
}

async function loseTheConnection({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
  await expect(
    await canvas.findByText(
      "We couldn't save that. Check your connection and try again.",
    ),
  ).toBeVisible()
  await expect(canvas.getByLabelText('Name')).toHaveValue(copy.profile.name)
}

async function pressTwiceWhileWaiting({ canvas, userEvent, args }: PlayStep) {
  const save = canvas.getByRole('button', { name: 'Save' })

  await userEvent.click(save)
  await expect(save).toBeDisabled()
  await expect(args.onSave).toHaveBeenCalledTimes(1)
}

export const TakenUserName: Story = {
  play: takeAFreeIdea,
}

export const LeavingWithChanges: Story = {
  play: leaveWithChanges,
}

export const LeavingWithoutChanges: Story = {
  play: leaveWithoutChanges,
}

export const TooManyWords: Story = {
  play: writeTooMuch,
}

export const AfterSigningUp: Story = {
  render: function showNewProfile({ onSave, onCheckUserName }) {
    return (
      <EditProfileScreen
        words={copy.finishing}
        onCheckUserName={onCheckUserName}
        onSave={onSave}
      />
    )
  },
  play: finishANewProfile,
}

export const NoConnection: Story = {
  args: {
    onSave: fn(async function loseConnection() {
      throw new Error('Network request failed')
    }),
  },
  play: loseTheConnection,
}

export const Waiting: Story = {
  args: {
    onSave: fn(async function neverAnswer() {
      await waitForever()
    }),
  },
  play: pressTwiceWhileWaiting,
}

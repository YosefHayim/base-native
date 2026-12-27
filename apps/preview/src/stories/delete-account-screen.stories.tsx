import type { Meta, StoryObj } from '@storybook/react-native'
import { DeleteAccountScreen } from 'base-native/delete-account-screen'
import { expect, fireEvent, fn } from 'storybook/test'

import copy from '@/copy/delete-account-screen.json'

const turnOffEmails = fn()

const meta: Meta<typeof DeleteAccountScreen> = {
  title: 'Delete account screen',
  component: DeleteAccountScreen,
  args: {
    goneOn: new Date(copy.goneOn),
    locale: 'en-GB',
    losses: copy.losses,
    reasons: [
      {
        id: 'emails',
        label: copy.tooManyEmails,
        instead: { label: copy.lessEmails, onPress: turnOffEmails },
      },
      ...copy.otherReasons,
    ],
    onBack: fn(),
    onDelete: fn(async function deleteAccount() {}),
    onDone: fn(),
    onExport: fn(),
  },
}

export default meta

type Story = StoryObj<typeof DeleteAccountScreen>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const LONG_WAIT = { timeout: 5000 }

async function refuse() {
  return { message: copy.problem }
}

async function loseConnection() {
  throw new Error('No connection')
}

function startHolding({ canvas }: PlayStep) {
  fireEvent.mouseDown(canvas.getByRole('button', { name: 'Hold to delete' }))
}

async function holdToDelete(step: PlayStep) {
  const { args, canvas, userEvent } = step

  await userEvent.click(canvas.getByText(copy.tooManyEmails))
  startHolding(step)

  await canvas.findByText('Your account is deleted', undefined, LONG_WAIT)
  await expect(
    canvas.getByText(
      'Changed your mind? Sign in before 26 January 2027 and all of it comes back. After that it’s gone for good.',
    ),
  ).toBeVisible()
  await expect(args.onDelete).toHaveBeenCalledTimes(1)
  await expect(args.onDelete).toHaveBeenCalledWith({ reasonId: 'emails' })
}

async function letGoTooEarly({ args, canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Hold to delete' }))

  await canvas.findByRole('button', { name: 'Keep holding to delete' })
  await expect(args.onDelete).not.toHaveBeenCalled()
}

async function pressTwiceWithScreenReader({ args, canvas }: PlayStep) {
  fireEvent.click(canvas.getByRole('button', { name: 'Hold to delete' }))

  const pressAgain = await canvas.findByRole('button', {
    name: 'Press again to delete',
  })

  await expect(args.onDelete).not.toHaveBeenCalled()
  fireEvent.click(pressAgain)

  await canvas.findByText('Your account is deleted')
  await expect(args.onDelete).toHaveBeenCalledTimes(1)
}

async function offerSmallerStep({ canvas, userEvent }: PlayStep) {
  await expect(canvas.queryByText(copy.lessEmails)).toBeNull()
  await userEvent.click(canvas.getByText(copy.tooManyEmails))
  await userEvent.click(canvas.getByRole('button', { name: copy.lessEmails }))
  await expect(turnOffEmails).toHaveBeenCalled()
}

async function bringNumbersBack(step: PlayStep) {
  startHolding(step)

  await step.canvas.findByText(copy.problem, undefined, LONG_WAIT)
  await expect(step.canvas.getByText('1,386')).toBeVisible()
}

async function askTwiceAfterRefusal({ args, canvas }: PlayStep) {
  fireEvent.click(canvas.getByRole('button', { name: 'Hold to delete' }))
  fireEvent.click(
    await canvas.findByRole('button', { name: 'Press again to delete' }),
  )

  await canvas.findByText(copy.problem)
  fireEvent.click(canvas.getByRole('button', { name: 'Hold to delete' }))
  await expect(args.onDelete).toHaveBeenCalledTimes(1)
}

async function sayNothingWasDeleted(step: PlayStep) {
  startHolding(step)

  await step.canvas.findByText(
    'Nothing was deleted. Check your connection and try again.',
    undefined,
    LONG_WAIT,
  )
  await expect(step.canvas.getByText('1,386')).toBeVisible()
}

export const Hold: Story = { play: holdToDelete }

export const LetGoTooEarly: Story = { play: letGoTooEarly }

export const ScreenReader: Story = { play: pressTwiceWithScreenReader }

export const SmallerStep: Story = { play: offerSmallerStep }

export const Refused: Story = {
  args: { onDelete: fn(refuse) },
  play: bringNumbersBack,
}

export const RefusedWithScreenReader: Story = {
  args: { onDelete: fn(refuse) },
  play: askTwiceAfterRefusal,
}

export const NoConnection: Story = {
  args: { onDelete: fn(loseConnection) },
  play: sayNothingWasDeleted,
}

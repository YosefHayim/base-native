import type { Meta, StoryObj } from '@storybook/react-native'
import { NewPasswordScreen } from 'base-native/new-password-screen'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/new-password-screen.json'

const meta: Meta<typeof NewPasswordScreen> = {
  title: 'New password screen',
  component: NewPasswordScreen,
  args: { onDone: fn(), onSave: fn() },
}

export default meta

type Story = StoryObj<typeof NewPasswordScreen>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const FIELD = 'New password'
const SAVE = { name: 'Save password' }

async function refuseTheOldOne({ password }: { password: string }) {
  if (password != copy.oldPassword) {
    return undefined
  }

  return { field: 'password', message: copy.usedBefore }
}

async function loseConnection() {
  throw new Error('No connection')
}

async function waitForever() {
  await new Promise(function neverFinish() {})
}

async function saveANewOne({ args, canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByLabelText(FIELD), copy.password)
  await expect(canvas.getByLabelText(copy.lengthRuleMet)).toBeInTheDocument()

  await userEvent.keyboard('{Enter}')
  await expect(args.onSave).toHaveBeenCalledWith({ password: copy.password })
  await expect(await canvas.findByText(copy.savedTitle)).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))
  await expect(args.onDone).toHaveBeenCalled()
}

async function writeAShortOne({ args, canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByLabelText(FIELD), copy.shortPassword)
  await userEvent.click(canvas.getByRole('button', SAVE))

  await expect(canvas.getByText(copy.passwordWeak)).toBeVisible()
  await expect(canvas.getByLabelText(FIELD)).toHaveFocus()
  await expect(args.onSave).not.toHaveBeenCalled()
}

async function lookAtIt({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByLabelText(FIELD)

  await userEvent.type(field, copy.password)
  await expect(field).toHaveAttribute('type', 'password')

  await userEvent.click(canvas.getByRole('button', { name: 'Show password' }))
  await expect(field).not.toHaveAttribute('type', 'password')
  await expect(field).toHaveFocus()
}

async function chooseTheOldOne({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByLabelText(FIELD)

  await userEvent.type(field, copy.oldPassword)
  await userEvent.click(canvas.getByRole('button', SAVE))
  await expect(await canvas.findByText(copy.usedBefore)).toBeVisible()
  await expect(field).toHaveValue(copy.oldPassword)

  await userEvent.type(field, 's')
  await expect(canvas.queryByText(copy.usedBefore)).toBeNull()
}

async function loseTheConnection({ canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByLabelText(FIELD), copy.password)
  await userEvent.click(canvas.getByRole('button', SAVE))
  await expect(await canvas.findByText(copy.failed)).toBeVisible()
  await expect(canvas.getByLabelText(FIELD)).toHaveValue(copy.password)
}

async function waitForTheAnswer({ canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByLabelText(FIELD), copy.password)
  await userEvent.click(canvas.getByRole('button', SAVE))
  await expect(canvas.getByRole('button', SAVE)).toBeDisabled()
}

export const SavingANewPassword: Story = {
  play: saveANewOne,
}

export const TooShort: Story = {
  play: writeAShortOne,
}

export const ShowingKeepsTheCursor: Story = {
  play: lookAtIt,
}

export const UsedBefore: Story = {
  args: { onSave: refuseTheOldOne },
  play: chooseTheOldOne,
}

export const NoConnection: Story = {
  args: { onSave: loseConnection },
  play: loseTheConnection,
}

export const Waiting: Story = {
  args: { onSave: waitForever },
  play: waitForTheAnswer,
}

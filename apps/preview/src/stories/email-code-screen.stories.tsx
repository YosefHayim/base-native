import type { Meta, StoryObj } from '@storybook/react-native'
import { EmailCodeScreen } from 'base-native/email-code-screen'
import { expect, fn, waitFor } from 'storybook/test'

import copy from '@/copy/email-code-screen.json'

const meta: Meta<typeof EmailCodeScreen> = {
  title: 'Email code screen',
  component: EmailCodeScreen,
  args: {
    email: copy.email,
    onBack: fn(),
    onChangeEmail: fn(),
    onCheck: fn(checkCode),
    onResend: fn(sendNewCode),
  },
}

export default meta

type Story = StoryObj<typeof EmailCodeScreen>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function checkCode(code: string) {
  await wait(ANSWER_TIME)

  if (code == copy.rightCode) {
    return undefined
  }

  return { message: copy.wrongCode }
}

async function sendNewCode() {
  await wait(ANSWER_TIME)
}

async function loseConnection() {
  await wait(ANSWER_TIME)
  throw new Error('No connection')
}

async function typeRightCode({ args, canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText(`We sent it to ${copy.email}`)).toBeVisible()
  await userEvent.type(canvas.getByRole('textbox'), copy.rightCode)

  await canvas.findByText('That’s right')
  await expect(args.onCheck).toHaveBeenCalledTimes(1)
  await expect(args.onCheck).toHaveBeenCalledWith(copy.rightCode)
}

async function pasteWholeMessage({ args, canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('textbox'))
  await userEvent.paste(copy.pastedCode)

  await canvas.findByText('That’s right')
  await expect(args.onCheck).toHaveBeenCalledWith(copy.rightCode)
}

async function typeWrongCode({ canvas, userEvent }: PlayStep) {
  const codeField = canvas.getByRole('textbox')

  await userEvent.type(codeField, copy.otherCode)
  await canvas.findByText(copy.wrongCode)
  await expect(codeField).toHaveValue('')
  await expect(codeField).toHaveFocus()

  await userEvent.type(codeField, '4')
  await expect(canvas.queryByText(copy.wrongCode)).toBeNull()
}

async function pressTooEarly({ args, canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByRole('textbox'), '48')
  await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))

  await expect(canvas.getByText('The code isn’t complete yet')).toBeVisible()
  await expect(canvas.getByRole('textbox')).toHaveValue('48')
  await expect(args.onCheck).not.toHaveBeenCalled()
}

async function keepCodeWithoutConnection(step: PlayStep) {
  const { args, canvas, userEvent } = step
  const codeField = canvas.getByRole('textbox')

  await userEvent.type(codeField, copy.rightCode)
  await canvas.findByText(NO_CONNECTION_WORDS)
  await expect(codeField).toHaveValue(copy.rightCode)

  await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))
  await expect(args.onCheck).toHaveBeenCalledTimes(2)
}

async function askForNewCode({ args, canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('New code in 0:01')).toBeVisible()

  const sendButton = await canvas.findByRole(
    'button',
    { name: 'Send a new code' },
    LONG_WAIT,
  )

  await userEvent.click(sendButton)
  await canvas.findByText('A new code is on its way')
  await expect(args.onResend).toHaveBeenCalledTimes(1)

  await waitFor(function countsAgain() {
    expect(canvas.getByText('New code in 0:01')).toBeVisible()
  })
}

function wait(milliseconds: number) {
  return new Promise(function startWaiting(finishWaiting) {
    setTimeout(finishWaiting, milliseconds)
  })
}

const ANSWER_TIME = 200
const LONG_WAIT = { timeout: 4000 }
const NO_CONNECTION_WORDS =
  'That didn’t go through. Check your connection and try again.'

export const RightCode: Story = { play: typeRightCode }

export const PastedCode: Story = { play: pasteWholeMessage }

export const WrongCode: Story = { play: typeWrongCode }

export const NotComplete: Story = { play: pressTooEarly }

export const NoConnection: Story = {
  args: { onCheck: fn(loseConnection) },
  play: keepCodeWithoutConnection,
}

export const SendAgain: Story = {
  args: { resendSeconds: 1 },
  play: askForNewCode,
}

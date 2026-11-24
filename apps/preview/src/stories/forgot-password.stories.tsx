import type { Meta, StoryObj } from '@storybook/react-native'
import {
  ForgotPassword,
  type ForgotPasswordStep,
} from 'base-native/forgot-password'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/forgot-password.json'

interface ForgotPasswordStoryProps {
  step: ForgotPasswordStep
}

function ForgotPasswordStory({ step }: ForgotPasswordStoryProps) {
  return <ForgotPassword labels={copy} step={step} />
}

const meta = {
  title: 'Forgot password',
  component: ForgotPasswordStory,
  args: {
    step: 'askEmail',
  },
} satisfies Meta<typeof ForgotPasswordStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function sendTheResetLink({ canvas, userEvent }: PlayStep) {
  const hiddenNote = canvas.queryByText(copy.sentLine)

  await expect(hiddenNote).toBeNull()

  const emailField = canvas.getByRole('textbox', { name: copy.emailLabel })

  await userEvent.type(emailField, 'ada@example.com')

  const sendButton = canvas.getByRole('button', { name: copy.sendLabel })

  await userEvent.click(sendButton)

  async function showTheSentLine() {
    const sentLine = canvas.getByText(copy.sentLine)

    await expect(sentLine).toBeVisible()
  }

  await waitFor(showTheSentLine)
}

export const AskEmail: Story = {
  play: sendTheResetLink,
}

export const CheckInbox: Story = {
  args: {
    step: 'checkInbox',
  },
}

export const SetPassword: Story = {
  args: {
    step: 'setPassword',
  },
}

export const Success: Story = {
  args: {
    step: 'success',
  },
}

import type { Meta, StoryObj } from '@storybook/react-native'
import {
  CheckEmail as CheckEmailScreen,
  EnterCode as EnterCodeScreen,
  Success as SuccessScreen,
} from 'base-native/verification'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/verification.json'

function CheckEmailStory() {
  return (
    <CheckEmailScreen
      heading={copy.checkHeading}
      resendLabel={copy.resend}
      sentLine={copy.sentLine}
    />
  )
}

function EnterCodeStory() {
  return (
    <EnterCodeScreen
      code={copy.code}
      confirmedLine={copy.confirmedLine}
      heading={copy.codeHeading}
      verifyLabel={copy.verify}
    />
  )
}

function SuccessStory() {
  return (
    <SuccessScreen
      continueLabel={copy.continueLabel}
      heading={copy.successHeading}
      verifiedLine={copy.verifiedLine}
    />
  )
}

const meta = {
  title: 'Verification',
  component: CheckEmailStory,
} satisfies Meta<typeof CheckEmailStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function typeTheCodeAndVerify({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox')
  const missingNote = canvas.queryByText(copy.confirmedLine)

  await expect(missingNote).toBeNull()

  await userEvent.click(field)
  await userEvent.type(field, copy.code)

  const verifyButton = canvas.getByRole('button', { name: copy.verify })

  await userEvent.click(verifyButton)

  async function showTheConfirmedLine() {
    const confirmedLine = canvas.getByText(copy.confirmedLine)

    await expect(confirmedLine).toBeVisible()
  }

  await waitFor(showTheConfirmedLine)
}

export const CheckEmail: Story = {}

export const EnterCode: Story = {
  render: EnterCodeStory,
  play: typeTheCodeAndVerify,
}

export const Success: Story = {
  render: SuccessStory,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { EmailTemplate } from 'base-native/email-template'
import { theme } from 'base-native/theme'
import { StyleSheet } from 'react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/email-template.json'

function WelcomeStory() {
  return (
    <EmailTemplate
      actionLabel={copy.openLabel}
      greeting={copy.greeting}
      kind="welcome"
      line={copy.line}
      style={looks.frame}
    />
  )
}

function VerificationStory() {
  return (
    <EmailTemplate
      actionLabel={copy.confirmLabel}
      code={copy.code}
      confirmation={copy.confirmation}
      greeting={copy.greeting}
      kind="verification"
      line={copy.line}
      style={looks.frame}
    />
  )
}

function VideoWelcomeStory() {
  return (
    <EmailTemplate
      actionLabel={copy.openLabel}
      greeting={copy.greeting}
      kind="videoWelcome"
      line={copy.line}
      playWord={copy.playWord}
      style={looks.frame}
    />
  )
}

function MockupStory() {
  return (
    <EmailTemplate
      actionLabel={copy.openLabel}
      greeting={copy.greeting}
      kind="mockup"
      line={copy.line}
      style={looks.frame}
    />
  )
}

const meta = {
  title: 'Message plates',
  component: WelcomeStory,
} satisfies Meta<typeof WelcomeStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function confirmTheCode({ canvas, userEvent }: PlayStep) {
  const missingConfirmation = canvas.queryByText(copy.confirmation)

  await expect(missingConfirmation).toBeNull()

  const confirmButton = canvas.getByRole('button', {
    name: copy.confirmLabel,
  })

  await userEvent.click(confirmButton)

  async function showConfirmation() {
    const confirmationLine = canvas.getByText(copy.confirmation)

    await expect(confirmationLine).toBeVisible()
  }

  await waitFor(showConfirmation)
}

export const Welcome: Story = {}

export const Verification: Story = {
  play: confirmTheCode,
  render: VerificationStory,
}

export const VideoWelcome: Story = {
  render: VideoWelcomeStory,
}

export const Mockup: Story = {
  render: MockupStory,
}

const looks = StyleSheet.create({
  frame: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
  },
})

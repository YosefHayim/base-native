import type { Meta, StoryObj } from '@storybook/react-native'
import { LogIn, type LogInLayout } from 'base-native/log-in'
import type { SocialPlatform } from 'base-native/social-button'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/log-in.json'

interface LogInStoryProps {
  layout: LogInLayout
}

interface LogInStoryLink {
  name: string
  sublinks: readonly string[]
}

interface LogInStorySocial {
  label: string
  platform: SocialPlatform
}

const noSublinks: readonly string[] = []

const keelLinks: readonly LogInStoryLink[] = [
  { name: copy.desk, sublinks: noSublinks },
  { name: copy.people, sublinks: noSublinks },
  { name: copy.billing, sublinks: noSublinks },
]

const socialChoices: readonly LogInStorySocial[] = [
  { platform: 'google', label: copy.googleLabel },
  { platform: 'apple', label: copy.appleLabel },
]

function LogInStory({ layout }: LogInStoryProps) {
  return (
    <LogIn
      closeMenuLabel={copy.closeMenu}
      confirmation={copy.confirmation}
      currentCaption={copy.currentCaption}
      emailLabel={copy.emailLabel}
      emailPlaceholder={copy.emailPlaceholder}
      heading={copy.heading}
      layout={layout}
      links={keelLinks}
      menuLabel={copy.menu}
      orEmail={copy.orEmail}
      passwordLabel={copy.passwordLabel}
      passwordPlaceholder={copy.passwordPlaceholder}
      plateLine={copy.plateLine}
      primaryAction={copy.primaryAction}
      productName={copy.productName}
      secondaryAction={copy.secondaryAction}
      socialChoices={socialChoices}
      submitLabel={copy.submitLabel}
    />
  )
}

const meta = {
  title: 'Sign-in layouts',
  component: LogInStory,
  args: {
    layout: 'header',
  },
} satisfies Meta<typeof LogInStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function signInFromTheHeader({ canvas, userEvent }: PlayStep) {
  const sampleEmail = 'ada@keel.test'
  const samplePassword = 'north-19'
  const emailField = canvas.getByLabelText(copy.emailLabel)
  const passwordField = canvas.getByLabelText(copy.passwordLabel)

  await userEvent.type(emailField, sampleEmail)
  await userEvent.type(passwordField, samplePassword)

  await expect(emailField).toHaveValue(sampleEmail)
  await expect(passwordField).toHaveValue(samplePassword)

  const missingLine = canvas.queryByText(copy.confirmation)

  await expect(missingLine).toBeNull()

  const logInButton = canvas.getByRole('button', { name: copy.submitLabel })

  await userEvent.click(logInButton)

  async function showConfirmation() {
    const confirmationLine = canvas.getByText(copy.confirmation)

    await expect(confirmationLine).toBeVisible()
  }

  await waitFor(showConfirmation)
}

export const Header: Story = {
  play: signInFromTheHeader,
}

export const Card: Story = {
  args: {
    layout: 'card',
  },
}

export const SocialLeading: Story = {
  args: {
    layout: 'socialLeading',
  },
}

export const Illustration: Story = {
  args: {
    layout: 'illustration',
  },
}

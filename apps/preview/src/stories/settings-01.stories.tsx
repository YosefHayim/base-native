import type { Meta, StoryObj } from '@storybook/react-native'
import { type SettingsPage, SettingsScreen } from 'base-native/settings-01'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/settings-01.json'

interface SettingsStoryProps {
  page: SettingsPage
}

function SettingsStory({ page }: SettingsStoryProps) {
  return <SettingsScreen copy={copy} page={page} />
}

const meta = {
  title: 'Sidebar settings',
  component: SettingsStory,
  args: {
    page: 'profile',
  },
} satisfies Meta<typeof SettingsStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function saveAPassword({ canvas, userEvent }: PlayStep) {
  const passwordField = canvas.getByLabelText(copy.password.newLabel)

  await userEvent.type(passwordField, copy.passwordSample)

  await expect(passwordField).toHaveValue(copy.passwordSample)

  const missingLine = canvas.queryByText(copy.password.savedNote)

  await expect(missingLine).toBeNull()

  const saveButton = canvas.getByRole('button', { name: copy.password.save })

  await userEvent.click(saveButton)

  async function showTheConfirmation() {
    const confirmationLine = canvas.getByText(copy.password.savedNote)

    await expect(confirmationLine).toBeVisible()
  }

  await waitFor(showTheConfirmation)
}

export const Profile: Story = {}

export const ProfileTwo: Story = {
  args: {
    page: 'profileTwo',
  },
}

export const ProfileThree: Story = {
  args: {
    page: 'profileThree',
  },
}

export const Company: Story = {
  args: {
    page: 'company',
  },
}

export const Password: Story = {
  args: {
    page: 'password',
  },
  play: saveAPassword,
}

export const Appearance: Story = {
  args: {
    page: 'appearance',
  },
}

export const Team: Story = {
  args: {
    page: 'team',
  },
}

export const TeamTwo: Story = {
  args: {
    page: 'teamTwo',
  },
}

export const TeamThree: Story = {
  args: {
    page: 'teamThree',
  },
}

export const Members: Story = {
  args: {
    page: 'members',
  },
}

export const Billing: Story = {
  args: {
    page: 'billing',
  },
}

export const BillingTwo: Story = {
  args: {
    page: 'billingTwo',
  },
}

export const BillingThree: Story = {
  args: {
    page: 'billingThree',
  },
}

export const BillingFour: Story = {
  args: {
    page: 'billingFour',
  },
}

export const BillingFive: Story = {
  args: {
    page: 'billingFive',
  },
}

export const BillingSix: Story = {
  args: {
    page: 'billingSix',
  },
}

export const Notifications: Story = {
  args: {
    page: 'notifications',
  },
}

export const NotificationsTwo: Story = {
  args: {
    page: 'notificationsTwo',
  },
}

export const NotificationsThree: Story = {
  args: {
    page: 'notificationsThree',
  },
}

export const Integrations: Story = {
  args: {
    page: 'integrations',
  },
}

export const IntegrationsTwo: Story = {
  args: {
    page: 'integrationsTwo',
  },
}

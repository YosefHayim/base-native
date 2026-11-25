import type { Meta, StoryObj } from '@storybook/react-native'
import { type SettingsPageKind, SettingsScreen } from 'base-native/settings-02'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/settings-02.json'
import { readSettingsScreenProps } from '@/pages/settings-02-preview'

interface SettingsStoryProps {
  page: SettingsPageKind
}

function SettingsStory({ page }: SettingsStoryProps) {
  const settingsProps = readSettingsScreenProps(page)

  return <SettingsScreen {...settingsProps} />
}

const meta = {
  title: 'Account settings',
  component: SettingsStory,
  args: {
    page: 'profile',
  },
} satisfies Meta<typeof SettingsStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function typeAPasswordAndSave({ canvas, userEvent }: PlayStep) {
  const missingLine = canvas.queryByText(copy.savedLine)

  await expect(missingLine).toBeNull()

  const currentPasswordField = canvas.getByLabelText(copy.currentPasswordLabel)

  await userEvent.type(currentPasswordField, 'harbor-night')

  const saveButton = canvas.getByRole('button', { name: copy.saveLabel })

  await userEvent.click(saveButton)

  async function showTheConfirmation() {
    const confirmationLine = canvas.getByText(copy.savedLine)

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
  play: typeAPasswordAndSave,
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

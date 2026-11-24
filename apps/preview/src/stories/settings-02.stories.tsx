import type { Meta, StoryObj } from '@storybook/react-native'
import {
  SettingsScreen,
  type SettingsPageKind,
} from 'base-native/settings-02'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/settings-02.json'
import { readSettingsScreenProps } from '@/pages/settings-02-preview'

function showSettingsStory(page: SettingsPageKind) {
  function SettingsStory() {
    const settingsProps = readSettingsScreenProps(page)

    return <SettingsScreen {...settingsProps} />
  }

  return SettingsStory
}

const ProfileScreen = showSettingsStory('profile')

const meta = {
  title: 'Settings pages',
  component: ProfileScreen,
} satisfies Meta<typeof ProfileScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function typeAPasswordAndSave({ canvas, userEvent }: PlayStep) {
  const missingLine = canvas.queryByText(copy.savedLine)

  await expect(missingLine).toBeNull()

  const currentPasswordField = canvas.getByLabelText(
    copy.currentPasswordLabel,
  )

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
  render: showSettingsStory('profileTwo'),
}

export const ProfileThree: Story = {
  render: showSettingsStory('profileThree'),
}

export const Company: Story = {
  render: showSettingsStory('company'),
}

export const Password: Story = {
  render: showSettingsStory('password'),
  play: typeAPasswordAndSave,
}

export const Appearance: Story = {
  render: showSettingsStory('appearance'),
}

export const Team: Story = {
  render: showSettingsStory('team'),
}

export const TeamTwo: Story = {
  render: showSettingsStory('teamTwo'),
}

export const TeamThree: Story = {
  render: showSettingsStory('teamThree'),
}

export const Members: Story = {
  render: showSettingsStory('members'),
}

export const Billing: Story = {
  render: showSettingsStory('billing'),
}

export const BillingTwo: Story = {
  render: showSettingsStory('billingTwo'),
}

export const BillingThree: Story = {
  render: showSettingsStory('billingThree'),
}

export const BillingFour: Story = {
  render: showSettingsStory('billingFour'),
}

export const BillingFive: Story = {
  render: showSettingsStory('billingFive'),
}

export const BillingSix: Story = {
  render: showSettingsStory('billingSix'),
}

export const Notifications: Story = {
  render: showSettingsStory('notifications'),
}

export const NotificationsTwo: Story = {
  render: showSettingsStory('notificationsTwo'),
}

export const NotificationsThree: Story = {
  render: showSettingsStory('notificationsThree'),
}

export const Integrations: Story = {
  render: showSettingsStory('integrations'),
}

export const IntegrationsTwo: Story = {
  render: showSettingsStory('integrationsTwo'),
}

import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { SettingsScreen } from './settings-01'

const profileWords = {
  heading: 'Personal details',
  lead: 'The name and email on this desk.',
  nameLabel: 'Name',
  namePlaceholder: 'Mira Cole',
  startingName: 'Mira Cole',
  emailLabel: 'Email',
  emailPlaceholder: 'mira@northmill.example',
  startingEmail: 'mira@northmill.example',
  nameHint: null,
  emailHint: null,
}

const planWords = {
  heading: 'Plan',
  lead: 'The plan for this desk.',
  planName: 'Studio',
  price: '$24 a month',
}

const noticeWords = {
  heading: 'Notices',
  lead: 'Messages for this desk.',
  notices: [
    {
      id: 'comments',
      label: 'Comments',
      lead: 'New comments.',
      startsOn: true,
    },
  ],
}

const connectionWords = {
  heading: 'Connections',
  lead: 'Tools linked to this desk.',
  connections: [
    { id: 'chat', name: 'Chat', lead: 'Team chat.', status: 'Connected' },
  ],
}

const copy = {
  sidebarTitle: 'Settings',
  sidebarLinks: [{ id: 'profile', label: 'Profile' }],
  profile: profileWords,
  profileTwo: { ...profileWords, heading: 'Public card' },
  profileThree: { ...profileWords, heading: 'Contact' },
  company: {
    heading: 'Company',
    lead: 'The name on invoices.',
    nameLabel: 'Company name',
    namePlaceholder: 'North mill',
    startingName: 'North mill',
  },
  password: {
    heading: 'Password',
    lead: 'Choose a new password.',
    newLabel: 'New password',
    newPlaceholder: 'Type a new password',
    againLabel: 'Repeat password',
    againPlaceholder: 'Type it again',
    save: 'Save password',
    savedNote: 'The new password is saved.',
  },
  appearance: {
    heading: 'Appearance',
    lead: 'Pick a look.',
    choices: [{ id: 'paper', label: 'Paper', lead: 'A light desk.' }],
  },
  teamHeading: 'Team',
  teamLead: 'People on this desk.',
  teamTwoHeading: 'Roles',
  teamTwoLead: 'What each person may change.',
  teamThreeHeading: 'Team cards',
  teamThreeLead: 'Cards for the team.',
  people: [
    { id: 'mira', name: 'Mira Cole', email: 'mira@example.com', role: 'Owner' },
  ],
  membersHeading: 'Members',
  membersLead: 'Everyone on this desk.',
  memberHeadings: ['Name', 'Role'],
  billing: planWords,
  billingTwo: { ...planWords, heading: 'Plan two' },
  billingThree: { ...planWords, heading: 'Plan three' },
  billingFour: { ...planWords, heading: 'Plan four' },
  billingFive: { ...planWords, heading: 'Plan five' },
  billingSix: { ...planWords, heading: 'Plan six' },
  notifications: noticeWords,
  notificationsTwo: { ...noticeWords, heading: 'Notices two' },
  notificationsThree: { ...noticeWords, heading: 'Notices three' },
  integrations: connectionWords,
  integrationsTwo: { ...connectionWords, heading: 'Connections two' },
}

async function showsTheProfilePage() {
  const view = await render(
    <SettingsScreen copy={copy} entrance="none" page="profile" />,
  )

  expect(view.getByText('Settings')).toBeTruthy()
  expect(view.getByText('Personal details')).toBeTruthy()
  expect(view.getByText('Name')).toBeTruthy()
}

async function confirmsTheSavedPassword() {
  const view = await render(
    <SettingsScreen copy={copy} entrance="none" page="password" />,
  )

  await fireEvent.press(view.getByRole('button', { name: 'Save password' }))

  expect(view.getByText('The new password is saved.')).toBeTruthy()
}

describe('SettingsScreen', function describeSettingsScreenOne() {
  test('shows the profile page', showsTheProfilePage)
  test('confirms the saved password', confirmsTheSavedPassword)
})

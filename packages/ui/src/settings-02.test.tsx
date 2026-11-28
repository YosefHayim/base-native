import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { SettingsScreen } from './settings-02'

const settings = {
  closeMenuLabel: 'Close menu',
  companyLabel: 'Company name',
  companyPlaceholder: 'Company name',
  companyText: 'Northwind Studio',
  connections: [{ id: 'chat', name: 'Chat', status: 'Connected' }],
  currentCaption: 'Current section',
  currentPasswordLabel: 'Current password',
  currentPasswordPlaceholder: 'Current password',
  darkChoice: 'Dark',
  emailLabel: 'Email',
  emailPlaceholder: 'you@example.com',
  emailText: 'mina@example.com',
  lightChoice: 'Light',
  links: [{ name: 'Settings', sublinks: ['Profile'] }],
  memberHeading: 'Name',
  members: [{ id: 'mina', name: 'Mina North', role: 'Owner' }],
  menuLabel: 'Menu',
  nameLabel: 'Name',
  namePlaceholder: 'Your name',
  nameText: 'Mina North',
  nextPasswordLabel: 'New password',
  nextPasswordPlaceholder: 'New password',
  notices: [{ id: 'comments', label: 'Comments', isOn: true }],
  page: 'profile' as const,
  pageNote: 'The name and email people see.',
  pageTitle: 'Your profile',
  planName: 'Studio plan',
  planPrice: '$24 a month',
  primaryAction: 'Upgrade',
  productName: 'Harbor',
  roleHeading: 'Role',
  saveLabel: 'Save password',
  savedLine: 'The new password is stored.',
  secondaryAction: 'Invite',
}

async function showsTheProfilePage() {
  const view = await render(<SettingsScreen {...settings} entrance="none" />)

  expect(view.getByText('Your profile')).toBeTruthy()
  expect(view.getByText('The name and email people see.')).toBeTruthy()
  expect(view.getByText('Name')).toBeTruthy()
}

async function confirmsTheSavedPassword() {
  const view = await render(
    <SettingsScreen {...settings} entrance="none" page="password" />,
  )

  await fireEvent.press(view.getByRole('button', { name: 'Save password' }))

  expect(view.getByText('The new password is stored.')).toBeTruthy()
}

describe('SettingsScreen', function describeSettingsScreenTwo() {
  test('shows the profile page', showsTheProfilePage)
  test('confirms the saved password', confirmsTheSavedPassword)
})

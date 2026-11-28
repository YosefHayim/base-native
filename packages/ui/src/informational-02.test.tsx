import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import {
  type InformationalHeader,
  InformationalScreen,
  type InformationalWords,
} from './informational-02'

async function rendersTheHeaderAndAssetList() {
  const view = await render(
    <InformationalScreen header={header} page="projectAssets" words={words} />,
  )

  expect(view.getByText('Northstar')).toBeTruthy()
  expect(view.getByText('Assets')).toBeTruthy()
  expect(view.getByText('Design system')).toBeTruthy()
}

async function confirmsThePropertySearch() {
  const view = await render(
    <InformationalScreen header={header} page="propertySearch" words={words} />,
  )

  await fireEvent.changeText(view.getByPlaceholderText('Search by lot'), '12')
  await fireEvent.press(view.getByRole('button', { name: 'Search' }))

  expect(view.getByText('Results ready')).toBeTruthy()
}

describe('InformationalScreen', function describeInformationalScreen() {
  test('renders the header and asset list', rendersTheHeaderAndAssetList)
  test('confirms the property search', confirmsThePropertySearch)
})

const header: InformationalHeader = {
  closeMenuLabel: 'Close menu',
  currentCaption: 'Current section',
  links: [{ name: 'Home', sublinks: [] }],
  menuLabel: 'Open menu',
  primaryAction: 'Upgrade',
  productName: 'Northstar',
  secondaryAction: 'Docs',
}

const words: InformationalWords = {
  tradeHistory: {
    headings: ['Date', 'Total'],
    lines: [],
    summary: 'Trades',
    title: 'Trades',
  },
  tradeHistoryWide: {
    headings: ['Date', 'Total'],
    lines: [],
    summary: 'Trades',
    title: 'Trades',
  },
  orders: {
    headings: ['Id', 'Total'],
    lines: [],
    summary: 'Orders',
    title: 'Orders',
  },
  ordersWide: {
    headings: ['Id', 'Total'],
    lines: [],
    summary: 'Orders',
    title: 'Orders',
  },
  customerDirectory: {
    headings: ['Name', 'Email'],
    lines: [],
    summary: 'Customers',
    title: 'Customers',
  },
  projectAssets: { title: 'Assets', names: ['Design system'] },
  connections: { title: 'Connections', names: ['Partner'] },
  customerOverview: {
    name: 'Ada Lovelace',
    secondLine: 'London',
    firstLine: 'Engineer',
  },
  messages: { lines: ['Welcome'], title: 'Messages' },
  messaging: { lines: ['Hello'], title: 'Messaging' },
  projectOverview: { lines: ['On track'], title: 'Project overview' },
  projectDetails: { lines: ['Owner: Ada'], title: 'Project details' },
  propertySearch: {
    buttonLabel: 'Search',
    confirmation: 'Results ready',
    label: 'Lot',
    placeholder: 'Search by lot',
    title: 'Lot search',
  },
  profile: { email: 'ada@example.com', name: 'Ada Lovelace' },
  profileWide: { email: 'ada@example.com', name: 'Ada Lovelace' },
  contentEditor: { label: 'Note', placeholder: 'Write a note', title: 'Notes' },
  calendarMonth: { title: 'Month' },
  calendarApplication: { title: 'Applications' },
  personalCalendar: { title: 'Personal' },
}

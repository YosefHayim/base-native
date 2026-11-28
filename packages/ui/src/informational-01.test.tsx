import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { InformationalScreen } from './informational-01'

type Copy = Parameters<typeof InformationalScreen>[0]['copy']

async function rendersTheSidebarAndAssetList() {
  const view = await render(
    <InformationalScreen copy={copy} page="projectAssets" />,
  )

  expect(view.getByText('Workspace')).toBeTruthy()
  expect(view.getByRole('header', { name: 'Assets' })).toBeTruthy()
  expect(view.getByText('Design system')).toBeTruthy()
  expect(view.getByText('Brand guide')).toBeTruthy()
}

async function confirmsTheLotSearch() {
  const view = await render(
    <InformationalScreen copy={copy} page="propertySearch" />,
  )

  await fireEvent.changeText(
    view.getByPlaceholderText('Search by lot'),
    'Lot 12',
  )
  await fireEvent.press(view.getByRole('button', { name: 'Search' }))

  expect(view.getByText('Results ready')).toBeTruthy()
}

describe('InformationalScreen', function describeInformationalScreen() {
  test('renders the sidebar and asset list', rendersTheSidebarAndAssetList)
  test('confirms the lot search', confirmsTheLotSearch)
})

const copy: Copy = {
  sidebarTitle: 'Workspace',
  sidebarLinks: ['Overview', 'Assets'],
  tradeTitle: 'Trades',
  tradeHeadings: ['Date', 'Total'],
  tradeLines: [],
  assetTitle: 'Assets',
  assetNames: ['Design system', 'Brand guide'],
  orderTitle: 'Orders',
  orderHeadings: ['Id', 'Total'],
  orderLines: [],
  customerName: 'Ada Lovelace',
  customerLines: ['Ada Lovelace'],
  directoryTitle: 'Customers',
  directoryHeadings: ['Name', 'Email'],
  directoryLines: [],
  monthTitle: 'This month',
  applicationTitle: 'Applications',
  personalTitle: 'Personal calendar',
  messageTitle: 'Messages',
  messageLines: ['Welcome'],
  messagingTitle: 'Messaging',
  messagingLines: ['Hello'],
  projectTitle: 'Project overview',
  projectLines: ['On track'],
  detailsTitle: 'Project details',
  detailLines: ['Owner: Ada'],
  listingTitle: 'Data sources',
  listingNames: ['Warehouse'],
  searchTitle: 'Lot search',
  searchLabel: 'Lot',
  searchPlaceholder: 'Search by lot',
  searchAction: 'Search',
  searchConfirmation: 'Results ready',
  profileName: 'Ada Lovelace',
  profileLines: ['Engineer'],
  editorTitle: 'Notes',
  editorLabel: 'Note',
  editorPlaceholder: 'Write a note',
}

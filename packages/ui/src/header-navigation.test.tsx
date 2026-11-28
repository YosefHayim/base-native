import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { HeaderNavigation } from './header-navigation'

async function rendersTheProductAndActions() {
  const view = await render(<HeaderNavigation {...createProps()} />)

  expect(view.getByText('Northstar')).toBeTruthy()
  expect(view.getByRole('button', { name: 'Docs' })).toBeTruthy()
  expect(view.getByRole('button', { name: 'Upgrade' })).toBeTruthy()
}

async function updatesTheCurrentPage() {
  const view = await render(<HeaderNavigation {...createProps()} />)

  await fireEvent.press(view.getByRole('link', { name: 'Reports' }))

  expect(view.getByLabelText('Current section').props['children']).toBe(
    'Reports',
  )
}

describe('HeaderNavigation', function describeHeaderNavigation() {
  test('renders the product and actions', rendersTheProductAndActions)
  test('updates the current page', updatesTheCurrentPage)
})

function createProps(): Parameters<typeof HeaderNavigation>[0] {
  return {
    closeMenuLabel: 'Close menu',
    currentCaption: 'Current section',
    links: [
      { name: 'Overview', sublinks: [] },
      { name: 'Reports', sublinks: [] },
    ],
    menuLabel: 'Open menu',
    primaryAction: 'Upgrade',
    productName: 'Northstar',
    secondaryAction: 'Docs',
    tier: 'dualTier',
  }
}

import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { Dashboard, type DashboardProps } from './dashboard-01'

async function rendersTheSelectedPageAndTable() {
  const view = await render(<Dashboard {...createDashboardProps()} />)

  expect(view.getByText('Northstar')).toBeTruthy()
  expect(view.getByLabelText('Current page').props['children']).toBe('Overview')
  expect(view.getByText('Date')).toBeTruthy()
  expect(view.getByText('Monday')).toBeTruthy()
}

async function picksAnotherPage() {
  const view = await render(<Dashboard {...createDashboardProps()} />)

  await fireEvent.press(view.getByRole('button', { name: 'Reports' }))

  expect(view.getByLabelText('Current page').props['children']).toBe('Reports')
}

describe('Dashboard', function describeDashboard() {
  test('renders the selected page and table', rendersTheSelectedPageAndTable)
  test('picks another page', picksAnotherPage)
})

function createDashboardProps(): DashboardProps {
  return {
    chartSeries: [],
    flow: 'stack',
    listLines: [],
    metric: null,
    pages: [{ name: 'Overview' }, { name: 'Reports' }],
    panel: 'table',
    personName: null,
    plateKind: null,
    plateLabel: null,
    plateNote: null,
    productName: 'Northstar',
    tableCaption: 'Recent activity',
    tableHeadingLeading: 'Date',
    tableHeadingTrailing: 'Total',
    tableLines: [{ id: 'monday', leading: 'Monday', trailing: '$10' }],
    titleCaption: 'Current page',
  }
}

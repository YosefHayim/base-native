import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { HeaderDashboard } from './dashboard-02'

type BoardProps = Parameters<typeof HeaderDashboard>[0]

async function rendersTheProfileName() {
  const view = await render(
    <HeaderDashboard {...createBoardProps({ kind: 'profile' })} />,
  )

  expect(view.getByText('Northstar')).toBeTruthy()
  expect(view.getByText('Avery Stone')).toBeTruthy()
}

async function rendersTheTableCaption() {
  const view = await render(
    <HeaderDashboard
      {...createBoardProps({
        kind: 'table',
        table: {
          caption: 'Weekly totals',
          heads: ['Day', 'Amount'],
          lines: [],
        },
      })}
    />,
  )

  expect(view.getByText('Weekly totals')).toBeTruthy()
  expect(view.getByText('Day')).toBeTruthy()
}

describe('HeaderDashboard', function describeHeaderDashboard() {
  test('renders the profile name', rendersTheProfileName)
  test('renders the table caption', rendersTheTableCaption)
})

function createBoardProps(overrides: Partial<BoardProps>): BoardProps {
  return {
    closeMenuLabel: 'Close menu',
    currentCaption: 'Current section',
    figure: null,
    kind: 'profile',
    links: [{ name: 'Home', sublinks: [] }],
    menuLabel: 'Open menu',
    metrics: [],
    people: [],
    personName: 'Avery Stone',
    primaryAction: 'Upgrade',
    productName: 'Northstar',
    secondaryAction: 'Docs',
    series: [],
    table: null,
    ...overrides,
  }
}

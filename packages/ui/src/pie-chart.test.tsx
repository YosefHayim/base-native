import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { PieChart } from './pie-chart'

const slices = [
  { amount: 25, name: 'Alpha' },
  { amount: 75, name: 'Beta' },
]

async function labelsTheChart() {
  const view = await render(<PieChart slices={slices} />)

  expect(view.getByLabelText('Alpha 25, Beta 75')).toBeTruthy()
}

async function showsTheLegend() {
  const view = await render(<PieChart layout="legend" slices={slices} />)
  const paths = view.root?.queryAll(function findPath(node) {
    return node.type == 'Path'
  })

  expect(view.getByText('Alpha')).toBeTruthy()
  expect(view.getByText('Beta')).toBeTruthy()
  expect(paths).toHaveLength(2)
}

describe('PieChart', function describePieChart() {
  test('labels the chart', labelsTheChart)
  test('shows the legend', showsTheLegend)
})

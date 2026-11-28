import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { Metric } from './metric'
import { theme } from './theme'

const copy: Parameters<typeof Metric>[0] = {
  change: {
    amount: '+12%',
    comparison: 'vs last month',
    trend: 'positive',
  },
  figure: '1,204',
  label: 'Active users',
  line: null,
  mark: null,
  menu: null,
}

async function rendersTheMetricCopy() {
  const view = await render(<Metric {...copy} />)

  expect(view.getByText('Active users')).toBeTruthy()
  expect(view.getByText('1,204')).toBeTruthy()
  expect(view.getByText('+12%')).toBeTruthy()
  expect(view.getByText('vs last month')).toBeTruthy()
}

async function tintsANegativeChange() {
  const view = await render(
    <Metric
      {...copy}
      change={{
        amount: '-4%',
        comparison: 'vs last month',
        trend: 'negative',
      }}
    />,
  )

  expect(view.getByText('-4%').props['style']).toEqual(
    expect.objectContaining({ color: theme.destructive }),
  )
}

describe('Metric', function describeMetric() {
  test('renders the metric copy', rendersTheMetricCopy)
  test('tints a negative change', tintsANegativeChange)
})

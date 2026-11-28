import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import {
  ChartContainer,
  ChartLegendContent,
  ChartLine,
  ChartTooltipContent,
} from './chart'

async function showsTheTooltipAndLegend() {
  const view = await render(
    <ChartContainer config={{ visits: { label: 'Visits' } }}>
      <ChartTooltipContent label="Monday" value="12" />
      <ChartLegendContent names={['Visits']} />
    </ChartContainer>,
  )

  expect(view.getByLabelText('Visits')).toBeTruthy()
  expect(view.getByText('Monday')).toBeTruthy()
  expect(view.getByText('12')).toBeTruthy()
  expect(view.getByText('Visits')).toBeTruthy()
}

async function drawsTheCategoryLabels() {
  const view = await render(
    <ChartLine
      series={[
        {
          name: 'Visits',
          readings: [
            { label: 'Jan', amount: 4 },
            { label: 'Feb', amount: 8 },
          ],
        },
      ]}
    />,
  )

  expect(view.getByText('Jan')).toBeTruthy()
  expect(view.getByText('Feb')).toBeTruthy()
}

describe('Chart', function describeChart() {
  test('shows the tooltip and legend', showsTheTooltipAndLegend)
  test('draws the category labels', drawsTheCategoryLabels)
})

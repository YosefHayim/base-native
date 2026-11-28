import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { RadarChart } from './radar-chart'

const scores = [
  { label: 'Speed', portion: 0.8 },
  { label: 'Focus', portion: 0.6 },
]

async function labelsTheChart() {
  const view = await render(<RadarChart scores={scores} />)

  expect(view.getByLabelText('Speed 80. Focus 60')).toBeTruthy()
}

async function showsTheScoreLabels() {
  const view = await render(<RadarChart scores={scores} />)
  const polygons = view.root?.queryAll(function findPolygon(node) {
    return node.type == 'Polygon'
  })

  expect(view.getByText('Speed')).toBeTruthy()
  expect(view.getByText('Focus')).toBeTruthy()
  expect(polygons).toHaveLength(5)
}

describe('RadarChart', function describeRadarChart() {
  test('labels the chart', labelsTheChart)
  test('shows the score labels', showsTheScoreLabels)
})

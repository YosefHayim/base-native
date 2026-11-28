import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { ActivityGauge } from './activity-gauge'

async function showsTheCenterWords() {
  const view = await render(
    <ActivityGauge
      rings={[{ amount: 7, label: 'Steps', maximum: 10 }]}
      subtitle="Today"
      title="Activity"
    />,
  )

  expect(view.getByText('Activity')).toBeTruthy()
  expect(view.getByText('Today')).toBeTruthy()
}

async function describesTheRingsForScreenReaders() {
  const view = await render(
    <ActivityGauge
      rings={[{ amount: 7, label: 'Steps', maximum: 10 }]}
      subtitle="Today"
      title="Activity"
    />,
  )

  expect(view.getByLabelText('Activity. Today. Steps 7 / 10')).toBeTruthy()
  expect(view.getByText('Steps')).toBeTruthy()
  expect(view.getByText('7 / 10')).toBeTruthy()
}

describe('ActivityGauge', function describeActivityGauge() {
  test('shows the center words', showsTheCenterWords)
  test(
    'describes the rings for screen readers',
    describesTheRingsForScreenReaders,
  )
})

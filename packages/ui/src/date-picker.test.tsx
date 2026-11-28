import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { DatePicker } from './date-picker'

type Labels = Parameters<typeof DatePicker>[0]['labels']

async function showsThePlaceholderAndTime() {
  const view = await render(<DatePicker labels={labels} layout="dateTime" />)

  expect(view.getByText('Choose a day')).toBeTruthy()
  expect(view.getByText('Local time')).toBeTruthy()
}

async function appliesTheChosenPreset() {
  const view = await render(
    <DatePicker labels={labels} layout="rangePresets" />,
  )

  expect(view.getByLabelText('Selected preset').props['children']).toBe(
    'No preset',
  )

  await fireEvent.press(view.getByRole('button', { name: 'Last 7 days' }))

  expect(view.getByLabelText('Selected preset').props['children']).toBe(
    'Last 7 days',
  )
}

describe('DatePicker', function describeDatePicker() {
  test('shows the placeholder and time', showsThePlaceholderAndTime)
  test('applies the chosen preset', appliesTheChosenPreset)
})

const labels: Labels = {
  openCalendar: 'Open calendar',
  placeholder: 'Choose a day',
  timeLabel: 'Local time',
  startCaption: 'From',
  endCaption: 'To',
  emptyDay: 'Not chosen',
  today: 'Today',
  lastSevenDays: 'Last 7 days',
  lastThirtyDays: 'Last 30 days',
  presetCaption: 'Selected preset',
  noPreset: 'No preset',
}

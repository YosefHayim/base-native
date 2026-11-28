import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { Calendar } from './calendar'

async function selectsThePressedDay() {
  const onSelect = vi.fn()
  const view = await render(
    <Calendar onSelect={onSelect} selected={new Date(2024, 0, 10)} />,
  )

  await fireEvent.press(view.getByText('10'))

  expect(onSelect).toHaveBeenCalledTimes(1)
  expect(onSelect.mock.calls[0][0]).toEqual(new Date(2024, 0, 10))
}

async function movesToTheNextMonth() {
  const view = await render(<Calendar selected={new Date(2024, 0, 10)} />)

  expect(view.getByText('January 2024')).toBeTruthy()

  await fireEvent.press(view.getByLabelText('Next month'))

  expect(view.getByText('February 2024')).toBeTruthy()
}

describe('Calendar', function describeCalendar() {
  test('selects the pressed day', selectsThePressedDay)
  test('moves to the next month', movesToTheNextMonth)
})

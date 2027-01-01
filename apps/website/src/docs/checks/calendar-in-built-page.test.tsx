import { renderToStaticMarkup } from 'react-dom/server'
import { Calendar } from 'touchmade/calendar'
import { DatePicker } from 'touchmade/date-picker'
import { describe, expect, test } from 'vitest'

const yesterday = new Date(Date.now() - 86_400_000)
const newYearsDay = new Date(2027, 0, 1)

describe('a calendar in a page that is built ahead', function describeBuiltPage() {
  test('shows its arrows and weekdays before the month is known', function showsItsFrame() {
    const page = renderToStaticMarkup(<Calendar />)

    expect(page).toContain('aria-label="Previous month"')
    expect(page).toContain('aria-label="Next month"')
    expect(page.split('>S<')).toHaveLength(3)
    expect(page).not.toContain('2009')
  })

  test('shows no month of long ago in a date picker with a range', function showsNoOldMonth() {
    for (const layout of ['range', 'rangePresets'] as const) {
      const page = renderToStaticMarkup(<DatePicker layout={layout} />)

      expect(page).toContain('aria-label="Next month"')
      expect(page).not.toContain('2009')
    }
  })

  test('keeps the Today button in one look until today is known', function keepsToday() {
    const page = renderToStaticMarkup(
      <Calendar maxDate={yesterday} showToday value={newYearsDay} />,
    )
    const withLimitInTheFuture = renderToStaticMarkup(
      <Calendar minDate={yesterday} showToday value={newYearsDay} />,
    )

    for (const drawnPage of [page, withLimitInTheFuture]) {
      const todayButton = drawnPage
        .split('<button')
        .find(function isTodayButton(button) {
          return button.includes('aria-label="Today"')
        })

      expect(todayButton).toBeDefined()
      expect(todayButton).not.toContain('disabled')
    }
  })
})

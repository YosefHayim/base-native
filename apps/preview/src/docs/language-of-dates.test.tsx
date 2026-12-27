import { Calendar } from 'base-native/calendar'
import { DesignProvider } from 'base-native/design-provider'
import { createLanguage } from 'base-native/language'
import { WeekStrip } from 'base-native/week-strip'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const english = createLanguage({ locale: 'en-US' })
const sundayFirst = createLanguage({ locale: 'en-US', weekStartsOn: 'sunday' })
const newYearsDay = new Date(2027, 0, 1)
const RealDateFormat = Intl.DateTimeFormat

// An app on a phone is never built ahead of time, so it answers at once.
vi.mock('react', async function answerAsOnAPhone(readReact) {
  const react = await readReact<typeof import('react')>()

  return {
    ...react,
    useSyncExternalStore: function readAnswer(
      _subscribe: unknown,
      readOnPhone: () => unknown,
    ) {
      return readOnPhone()
    },
  }
})

describe('dates on a German phone', function describeGermanPhone() {
  beforeEach(function setPhoneToGerman() {
    vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(
      function createDateFormat(locale = 'de-DE', options) {
        return new RealDateFormat(locale, options)
      },
    )
  })

  afterEach(function letTheLanguageGo() {
    vi.restoreAllMocks()
  })

  test('are German from the first drawing', function followsThePhone() {
    const calendar = renderToStaticMarkup(<Calendar value={newYearsDay} />)
    const weekStrip = renderToStaticMarkup(
      <WeekStrip defaultValue={newYearsDay} />,
    )

    expect(calendar).toContain('Januar 2027')
    expect(weekStrip).toContain('Januar')
  })

  test('are English in an app that speaks only English', function keepsEnglish() {
    const calendar = renderToStaticMarkup(
      <DesignProvider language={english}>
        <Calendar value={newYearsDay} />
      </DesignProvider>,
    )

    expect(calendar).toContain('January 2027')
    expect(calendar).not.toContain('Januar 2027')
  })

  test('follow the control that names its own language', function keepsOwn() {
    const weekStrip = renderToStaticMarkup(
      <DesignProvider language={english}>
        <WeekStrip defaultValue={newYearsDay} locale="fr-FR" />
      </DesignProvider>,
    )

    expect(weekStrip).toContain('janvier')
  })

  test('start the week on Monday until the app names a day', function startsWeek() {
    const usual = renderToStaticMarkup(
      <DesignProvider language={english}>
        <WeekStrip defaultValue={newYearsDay} />
      </DesignProvider>,
    )
    const chosen = renderToStaticMarkup(
      <DesignProvider language={sundayFirst}>
        <WeekStrip defaultValue={newYearsDay} />
      </DesignProvider>,
    )

    expect(usual.indexOf('Monday')).toBeLessThan(usual.indexOf('Sunday'))
    expect(chosen.indexOf('Sunday')).toBeLessThan(chosen.indexOf('Monday'))
  })

  test('open on this month at once', function opensOnThisMonth() {
    const today = new Date()
    const month = new Date(today.getFullYear(), today.getMonth(), 1)
    const calendar = renderToStaticMarkup(<Calendar />)
    const monthName = new RealDateFormat('de-DE', {
      month: 'long',
      year: 'numeric',
    })

    expect(calendar).toContain(monthName.format(month))
    expect(calendar).not.toContain('2009')
  })
})

import { describe, expect, test } from 'vitest'

import { listWeekdays } from '../dates-and-times/calendar-day-grid'
import { listMonthWeeks } from '../dates-and-times/calendar-days'
import { writePageTitle } from '../dates-and-times/calendar-words'
import { createLanguage, defaultLanguage, joinLanguages } from './language'

const march = new Date(2024, 2, 1)

function followsThePhoneByItself() {
  expect(defaultLanguage.locale).toBeUndefined()
  expect(defaultLanguage.weekStartsOn).toBe('sunday')
}

function takesOverWhatIsNotSaid() {
  const german = createLanguage({
    locale: 'de-DE',
    weekStartsOn: 'monday',
  })
  const austrian = createLanguage({ locale: 'de-AT' })

  const joined = joinLanguages(german, austrian)

  expect(joined.locale).toBe('de-AT')
  expect(joined.weekStartsOn).toBe('monday')
}

function writesDatesInTheLocale() {
  const title = writePageTitle({ view: 'days', month: march }, 'de-DE')

  expect(title).toBe('März 2024')
}

function readFirstDay(weekStartsOn: 'sunday' | 'monday' | 'saturday') {
  const [firstWeek] = listMonthWeeks(march, true, weekStartsOn)

  return firstWeek?.[0]?.day
}

// 1 March 2024 was a Friday.
function startsTheWeekWhereTheCountryDoes() {
  expect(readFirstDay('sunday')).toEqual(new Date(2024, 1, 25))
  expect(readFirstDay('monday')).toEqual(new Date(2024, 1, 26))
  expect(readFirstDay('saturday')).toEqual(new Date(2024, 1, 24))
}

function namesTheDaysInTheSameOrder() {
  const letters = listWeekdays('en-US', 'monday').map(
    function readLetter(weekday) {
      return weekday.label
    },
  )

  expect(letters.join('')).toBe('MTWTFSS')
}

describe('the language of the controls', function describeLanguage() {
  test('without a language the phone decides', followsThePhoneByItself)
  test('a language inside another one takes over', takesOverWhatIsNotSaid)
  test('dates are written in its locale', writesDatesInTheLocale)
  test('a week starts on its first day', startsTheWeekWhereTheCountryDoes)
  test('the letters above follow that order', namesTheDaysInTheSameOrder)
})

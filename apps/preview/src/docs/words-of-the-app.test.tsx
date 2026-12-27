import { Calendar } from 'base-native/calendar'
import { CopyButton } from 'base-native/copy-button'
import { DesignProvider } from 'base-native/design-provider'
import { createLanguage, type Language } from 'base-native/language'
import { MultiSelect } from 'base-native/multi-select'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'

const german = createLanguage({
  words: {
    shared: { copy: 'Kopieren', today: 'Heute' },
    calendar: { nextMonth: 'Nächster Monat' },
    multiSelect: {
      remove(label) {
        return `${label} entfernen`
      },
    },
  },
})

const austrian = createLanguage({ words: { shared: { today: 'Heit' } } })

const longToday = createLanguage({
  words: {
    shared: { today: 'Heute' },
    calendar: { today: 'Zum heutigen Tag', nextMonth: undefined },
  },
})

const march = <Calendar showToday defaultMonth={new Date(2024, 2, 1)} />

const toppings = (
  <MultiSelect
    defaultValue={['basil']}
    label="Toppings"
    options={[{ value: 'basil', label: 'Basil' }]}
  />
)

function writeScreen(language: Language, screen: ReactNode) {
  return renderToStaticMarkup(
    <DesignProvider language={language}>{screen}</DesignProvider>,
  )
}

function saysASharedWordEverywhere() {
  expect(writeScreen(german, <CopyButton text="A-120" />)).toContain('Kopieren')
  expect(writeScreen(german, march)).toContain('Heute')
}

function staysEnglishWhereAWordIsMissing() {
  const calendar = writeScreen(german, march)

  expect(calendar).toContain('Nächster Monat')
  expect(calendar).toContain('Previous month')
}

function saysTheWordOfItsGroupFirst() {
  expect(writeScreen(longToday, march)).toContain('Zum heutigen Tag')
}

function staysEnglishForAnUndefinedWord() {
  expect(writeScreen(longToday, march)).toContain('Next month')
}

function bendsAWordAroundAName() {
  expect(writeScreen(german, toppings)).toContain('Basil entfernen')
}

function listensToTheControlFirst() {
  const button = writeScreen(
    german,
    <CopyButton label="Nummer kopieren" text="A-120" />,
  )

  expect(button).toContain('Nummer kopieren')
  expect(button).not.toContain('Kopieren')
}

function neverMixesTwoLanguages() {
  const calendar = writeScreen(
    longToday,
    <DesignProvider language={austrian}>{march}</DesignProvider>,
  )

  expect(calendar).toContain('Heit')
  expect(calendar).not.toContain('Zum heutigen Tag')
}

function takesOverTheOtherWords() {
  const calendar = writeScreen(
    german,
    <DesignProvider language={austrian}>{march}</DesignProvider>,
  )

  expect(calendar).toContain('Heit')
  expect(calendar).toContain('Nächster Monat')
}

describe('one list of words for the whole app', function describeWords() {
  test('a shared word is translated once', saysASharedWordEverywhere)
  test('a missing word stays English', staysEnglishWhereAWordIsMissing)
  test('an undefined word stays English', staysEnglishForAnUndefinedWord)
  test('a control can say a shared word its way', saysTheWordOfItsGroupFirst)
  test('a word can be built around a name', bendsAWordAroundAName)
  test('a word on one control wins', listensToTheControlFirst)
  test('a language inside another one keeps the rest', takesOverTheOtherWords)
  test('the inner language wins with all its words', neverMixesTwoLanguages)
})

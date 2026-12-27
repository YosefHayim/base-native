import { describe, expect, test } from 'vitest'

import { LANGUAGE_NAMES } from './language-picker-names'
import {
  describeLanguages,
  findPhoneLanguage,
  isRightToLeftLanguage,
  type ShownLanguage,
  searchLanguages,
} from './language-picker-rules'

const languages = describeLanguages(
  ['de', 'en', 'fr', 'he', 'pt-BR', 'pt-PT', 'zh-Hans', 'zh-Hant'],
  'en-US',
)

function readCodes(shownLanguages: readonly ShownLanguage[]) {
  return shownLanguages.map(function readCode({ code }) {
    return code
  })
}

describe('a language in the list', function describeNames() {
  test('is written in its own words and in the words of the app', function namesTwice() {
    const [german] = describeLanguages(['de'], 'en-US')
    const [germanInSpanish] = describeLanguages(['de'], 'es')

    expect(german).toMatchObject({
      ownName: 'Deutsch',
      translatedName: 'German',
      continueLabel: 'Weiter',
    })
    expect(germanInSpanish?.translatedName).toBe('alemán')
  })

  test('is written once when both names only differ in a capital', function writeOnce() {
    const [spanishInSpanish] = describeLanguages(['es'], 'es')

    expect(spanishInSpanish?.translatedName).toBe('Español')
  })

  test('takes the names the app gives, and its code without any', function takesOwnNames() {
    const [scots, unknown] = describeLanguages(
      [{ code: 'sco', ownName: 'Scots leid', translatedName: 'Scots' }, 'xx'],
      'en-US',
    )

    expect(scots).toMatchObject({
      ownName: 'Scots leid',
      translatedName: 'Scots',
      continueLabel: '',
    })
    expect(unknown?.ownName).toBe('xx')
  })

  test('knows that it runs from right to left, also with a country', function knowsSide() {
    expect(isRightToLeftLanguage('he')).toBe(true)
    expect(isRightToLeftLanguage('ar-EG')).toBe(true)
    expect(isRightToLeftLanguage('de')).toBe(false)
  })

  test('is in the names of the kit only once', function hasNoTwins() {
    const codes = LANGUAGE_NAMES.map(function readCode({ code }) {
      return code
    })

    expect(new Set(codes).size).toBe(codes.length)
  })
})

describe('the language of the phone', function describePhone() {
  function findCode(phoneLocale: string) {
    return findPhoneLanguage(languages, phoneLocale)?.code
  }

  test('is the exact one where the app has it', function findsExact() {
    expect(findCode('pt-PT')).toBe('pt-PT')
  })

  test('is a related one for another country', function findsRelated() {
    expect(findCode('de-AT')).toBe('de')
    expect(findCode('pt-AO')).toBe('pt-BR')
  })

  test('in China and Taiwan has the right letters', function findsScript() {
    expect(findCode('zh-TW')).toBe('zh-Hant')
    expect(findCode('zh-Hant-HK')).toBe('zh-Hant')
    expect(findCode('zh-CN')).toBe('zh-Hans')
  })

  test('is nothing when the app does not speak it', function findsNothing() {
    expect(findCode('sv-SE')).toBeUndefined()
  })
})

describe('the search', function describeSearch() {
  test('finds a language by either name, its code and without accents', function finds() {
    expect(readCodes(searchLanguages(languages, 'german'))).toEqual(['de'])
    expect(readCodes(searchLanguages(languages, 'Deutsch'))).toEqual(['de'])
    expect(readCodes(searchLanguages(languages, 'francais'))).toEqual(['fr'])
    expect(readCodes(searchLanguages(languages, 'עבר'))).toEqual(['he'])
    expect(readCodes(searchLanguages(languages, 'pt-b'))).toEqual(['pt-BR'])
  })

  test('puts names that start with it first', function putsStartsFirst() {
    const shuffled = describeLanguages(['fr', 'af', 'en'], 'en-US')

    expect(readCodes(searchLanguages(shuffled, 'en'))).toEqual(['en', 'fr'])
  })

  test('shows everything for nothing but spaces', function showsAll() {
    expect(searchLanguages(languages, '  ')).toBe(languages)
  })
})

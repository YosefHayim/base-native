import { describe, expect, test } from 'vitest'

import { writeSearchDescription, writeSearchTitle } from './search-words'

function describeSearchWords() {
  test('a title says what the component is for', function namesReactNative() {
    const title = writeSearchTitle('Date picker', '/components/date-picker')

    expect(title).toBe('Date picker for React Native and Expo')
  })

  test('a component is found under the name that people type', function usesSearchedName() {
    const title = writeSearchTitle('Input OTP', '/components/input-otp')

    expect(title).toBe('OTP input for React Native and Expo')
  })

  test('a short description also says where the component goes', function closesShortDescription() {
    const description = writeSearchDescription('A label you can dismiss.')

    expect(description).toBe(
      'A label you can dismiss. Copy it into your React Native or Expo app.',
    )
  })

  test('a long description ends after a whole sentence', function endsAfterSentence() {
    const firstSentence =
      'A dial for one value, as half a circle or a whole one.'
    const longSentence = `Areas have names, ${'and more names, '.repeat(9)}too.`

    const description = writeSearchDescription(
      `${firstSentence} ${longSentence}`,
    )

    expect(description).toBe(
      `${firstSentence} Copy it into your React Native or Expo app.`,
    )
  })
}

describe('what a search result says about a component', describeSearchWords)

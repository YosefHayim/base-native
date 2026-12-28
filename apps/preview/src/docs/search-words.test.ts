import { describe, expect, test } from 'vitest'

import {
  isNamed,
  writeSearchDescription,
  writeSearchTitle,
} from './search-words'

function describeSearchWords() {
  test('a title says what the component is for', function namesReactNative() {
    const title = writeSearchTitle('Date picker', '/components/date-picker')

    expect(title).toBe('Date picker for React Native and Expo')
  })

  test('a component is found under the name that people type', function usesSearchedName() {
    const title = writeSearchTitle('Input OTP', '/components/input-otp')

    expect(title).toBe('OTP input for React Native and Expo')
  })

  test.each([
    ['muscle map', '/components/body-map', 'Body map'],
    ['body highlighter', '/components/body-map', 'Body map'],
    ['onboarding screen', '/components/welcome-screen', 'Welcome'],
    ['login screen', '/components/sign-in-screen', 'Sign in'],
    ['ruler picker', '/components/tape-measure', 'Tape measure'],
    ['contribution graph', '/components/streak-map', 'Streak map'],
    ['calendar heatmap', '/components/streak-map', 'Streak map'],
    ['before after slider', '/components/image-comparison', 'Comparison'],
    ['slide to confirm', '/components/confirm-slider', 'Confirm slider'],
    ['swipe button', '/components/confirm-slider', 'Confirm slider'],
    ['animated counter', '/components/number-ticker', 'Number ticker'],
    ['circular slider', '/components/dial', 'Dial'],
    ['app tour', '/components/feature-tour', 'Feature tour'],
    ['tinder swipe cards', '/components/sort-deck', 'Sort deck'],
    ['phone number input', '/components/phone-field', 'Phone field'],
    ['drag and drop list', '/components/reorder-list', 'Reorder list'],
    ['draggable grid', '/components/sortable-grid', 'Sortable grid'],
    ['range slider', '/components/price-range', 'Price range'],
  ])(
    'typing "%s" finds %s, also under our own name',
    function findsByBothNames(typedText, href, label) {
      const page = { href, label }
      const ownName = label.toLowerCase()

      expect(isNamed(page, typedText)).toBe(true)
      expect(isNamed(page, ownName)).toBe(true)
      expect(isNamed(page, 'spaceship')).toBe(false)
    },
  )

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

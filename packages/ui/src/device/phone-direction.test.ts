import { Platform } from 'react-native'
import { afterEach, expect, test } from 'vitest'

import { keepsLeftOnLeft } from './keeps-left-on-left'
import { pickPhoneDirection } from './phone-direction'

const testPlatform = Platform.OS

afterEach(function restorePlatform() {
  Platform.OS = testPlatform
})

test('a phone that reads from right to left does not mirror a drawing', function staysAsDrawn() {
  Platform.OS = 'ios'

  expect(keepsLeftOnLeft()).toEqual({ direction: 'ltr' })
})

test('words keep their own reading direction on a phone', function keepsDirection() {
  Platform.OS = 'android'

  expect(pickPhoneDirection('rtl')).toEqual({ direction: 'rtl' })
  expect(pickPhoneDirection('ltr')).toEqual({ direction: 'ltr' })
})

test('a browser gets no direction as a style, because it refuses one', function leavesItToTheElement() {
  Platform.OS = 'web'

  expect(keepsLeftOnLeft()).toBeNull()
  expect(pickPhoneDirection('rtl')).toBeNull()
})

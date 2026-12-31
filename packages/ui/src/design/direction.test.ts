import { StyleSheet } from 'react-native'
import { expect, test } from 'vitest'

import { Platform } from '../../tests/react-native-stub'
import { defaultDesign } from './design/design'
import { DirectionProvider } from './direction'

function readRootStyle() {
  const shared = DirectionProvider({ direction: 'rtl', children: null })
  const entrance = shared.props.children
  const root = entrance.props.children

  return StyleSheet.flatten(root.props.style)
}

test('a phone lays out the provider in its direction', function turnsThePhoneLayout() {
  Platform.OS = 'ios'

  expect(readRootStyle()).toMatchObject({ direction: 'rtl' })

  Platform.OS = 'web'
})

// Android reads a text color of zero as none at all, and draws the words black.
test('hidden words get a color that Android does not read as black', function keepsWordsHidden() {
  expect(defaultDesign.light.transparent).toBe('#00000001')
  expect(defaultDesign.dark.transparent).toBe('#00000001')
})

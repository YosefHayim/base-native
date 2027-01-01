import type { ReactElement } from 'react'
import { Platform, StyleSheet, type ViewProps } from 'react-native'
import { afterEach, expect, test } from 'vitest'

import { StickerFigure } from './figure'

const testPlatform = Platform.OS

afterEach(function restorePlatform() {
  Platform.OS = testPlatform
})

function readSticker(lifted: number) {
  const sticker: ReactElement<ViewProps> = StickerFigure({
    children: null,
    outline: 'square',
    size: 80,
    direction: { x: 0, y: -1 },
    lifted,
    height: 0,
  })

  return StyleSheet.flatten(sticker.props.style)
}

// The fold is measured from the left, and such a phone swaps left and right.
test('a sticker stays in its place on a phone that reads from right to left', function staysInPlace() {
  Platform.OS = 'ios'

  expect(readSticker(0.2)).toMatchObject({ direction: 'ltr' })
  expect(readSticker(0)).toMatchObject({ direction: 'ltr' })
})

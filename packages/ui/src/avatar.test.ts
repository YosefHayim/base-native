import { describe, expect, test } from 'vitest'
import { pickAvatarSize } from './avatar'
import { theme } from './theme'

function returnsTheDefaultSize() {
  const size = 'default' as const

  const pixelSize = pickAvatarSize(size, theme)

  expect(pixelSize).toBe(32)
}

function returnsTheSmallSize() {
  const size = 'sm' as const

  const pixelSize = pickAvatarSize(size, theme)

  expect(pixelSize).toBe(24)
}

function returnsTheLargeSize() {
  const size = 'lg' as const

  const pixelSize = pickAvatarSize(size, theme)

  expect(pixelSize).toBe(40)
}

function describePickAvatarSize() {
  test('returns 32 pixels for the default size', returnsTheDefaultSize)
  test('returns 24 pixels for the small size', returnsTheSmallSize)
  test('returns 40 pixels for the large size', returnsTheLargeSize)
}

describe('pickAvatarSize', describePickAvatarSize)

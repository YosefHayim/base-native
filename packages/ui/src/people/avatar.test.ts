import { describe, expect, test } from 'vitest'
import { design } from '../design/design'
import { pickAvatarSize } from './avatar'

function returnsTheDefaultSize() {
  const size = 'md' as const

  const pixelSize = pickAvatarSize(size, design)

  expect(pixelSize).toBe(32)
}

function returnsTheSmallSize() {
  const size = 'sm' as const

  const pixelSize = pickAvatarSize(size, design)

  expect(pixelSize).toBe(24)
}

function returnsTheLargeSize() {
  const size = 'lg' as const

  const pixelSize = pickAvatarSize(size, design)

  expect(pixelSize).toBe(40)
}

function returnsTheExtraLargeSize() {
  const size = 'xl' as const

  const pixelSize = pickAvatarSize(size, design)

  expect(pixelSize).toBe(80)
}

function describePickAvatarSize() {
  test('returns 32 pixels for the default size', returnsTheDefaultSize)
  test('returns 24 pixels for the small size', returnsTheSmallSize)
  test('returns 40 pixels for the large size', returnsTheLargeSize)
  test('returns 80 pixels for a profile screen', returnsTheExtraLargeSize)
}

describe('pickAvatarSize', describePickAvatarSize)

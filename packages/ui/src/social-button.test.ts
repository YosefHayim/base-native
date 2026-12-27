import { describe, expect, test } from 'vitest'

import { listBrandIconNames } from './brand-icon-registry'
import { listSocialPlatforms } from './social-button'

const STORE_BRANDS: readonly string[] = [
  'appgallery',
  'galaxy-store',
  'google-play',
]

function listsEverySocialPlatform() {
  const platforms = listSocialPlatforms()
  const expected = listBrandIconNames().filter(function isSocial(name) {
    return STORE_BRANDS.includes(name) == false
  })

  expect([...platforms].sort()).toEqual([...expected].sort())
  expect(new Set(platforms).size).toBe(platforms.length)
  expect(platforms).toHaveLength(21)
}

describe('listSocialPlatforms', function describeListSocialPlatforms() {
  test('lists every brand except the app stores', listsEverySocialPlatform)
})

import { describe, expect, test } from 'vitest'

import { listBrandIconNames } from './brand-icon-registry'
import { listSocialPlatforms } from './social-button'

const BRANDS_WITHOUT_ACCOUNTS: readonly string[] = [
  'appgallery',
  'bun',
  'galaxy-store',
  'google-play',
  'npm',
  'pnpm',
  'yarn',
]

function listsEverySocialPlatform() {
  const platforms = listSocialPlatforms()
  const expected = listBrandIconNames().filter(function isSocial(name) {
    return BRANDS_WITHOUT_ACCOUNTS.includes(name) == false
  })

  expect([...platforms].sort()).toEqual([...expected].sort())
  expect(new Set(platforms).size).toBe(platforms.length)
  expect(platforms).toHaveLength(21)
}

describe('listSocialPlatforms', function describeListSocialPlatforms() {
  test(
    'lists every brand except the app stores and the package managers',
    listsEverySocialPlatform,
  )
})

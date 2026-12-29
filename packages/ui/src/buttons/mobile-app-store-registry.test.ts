import { describe, expect, test } from 'vitest'

import { readBrandIconDefinition } from '../icons/brand-icon-registry'
import {
  type MobileAppStore,
  readStoreBrand,
} from './mobile-app-store-registry'

function readLogoTitle(store: MobileAppStore): string {
  const brand = readStoreBrand(store)

  return readBrandIconDefinition(brand).title
}

function wearsTheLogoOfItsOwnStore() {
  expect(readLogoTitle('google-play')).toBe('Google Play')
  expect(readLogoTitle('apple-app-store')).toBe('Apple')
  expect(readLogoTitle('samsung-galaxy-store')).toBe('Galaxy Store')
  expect(readLogoTitle('huawei-appgallery')).toBe('AppGallery')
}

describe('app store logos', function describeAppStoreLogos() {
  test(
    'every button wears the logo of its own store',
    wearsTheLogoOfItsOwnStore,
  )
})

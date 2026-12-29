import { describe, expect, test } from 'vitest'

import { readBrandIconDefinition } from '../icons/brand-icon-registry'
import {
  type MobileAppStore,
  readStoreBrand,
  readStoreWords,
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

function saysTheWordsOfAppleAndGoogle() {
  expect(readStoreWords('apple-app-store')).toEqual({
    eyebrow: 'Download on the',
    storeName: 'App Store',
  })
  expect(readStoreWords('google-play')).toEqual({
    eyebrow: 'GET IT ON',
    storeName: 'Google Play',
  })
}

describe('app store logos', function describeAppStoreLogos() {
  test(
    'without words of the app it says what Apple and Google write',
    saysTheWordsOfAppleAndGoogle,
  )
  test(
    'every button wears the logo of its own store',
    wearsTheLogoOfItsOwnStore,
  )
})

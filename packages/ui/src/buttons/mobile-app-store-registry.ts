import type { BrandIconName } from '../icons/brand-icon-registry'

export type MobileAppStore =
  | 'google-play'
  | 'apple-app-store'
  | 'samsung-galaxy-store'
  | 'huawei-appgallery'

export type MobileAppStoreSize = 'md' | 'lg'

export interface StoreButtonMetrics {
  eyebrowLineHeight: number
  eyebrowSize: number
  gap: number
  height: number
  markSide: number
  minWidth: number
  paddingHorizontal: number
  storeNameLineHeight: number
  storeNameSize: number
}

export function readStoreButtonMetrics(
  size: MobileAppStoreSize,
): StoreButtonMetrics {
  switch (size) {
    case 'md':
      return {
        eyebrowLineHeight: 11,
        eyebrowSize: 9,
        gap: 8,
        height: 40,
        markSide: 24,
        minWidth: 132,
        paddingHorizontal: 10,
        storeNameLineHeight: 20,
        storeNameSize: 17,
      }

    case 'lg':
      return {
        eyebrowLineHeight: 14,
        eyebrowSize: 11,
        gap: 10,
        height: 52,
        markSide: 32,
        minWidth: 170,
        paddingHorizontal: 13,
        storeNameLineHeight: 25,
        storeNameSize: 22,
      }
  }
}

export function readStoreBrand(store: MobileAppStore): BrandIconName {
  switch (store) {
    case 'google-play':
      return 'google-play'

    case 'apple-app-store':
      return 'apple'

    case 'samsung-galaxy-store':
      return 'galaxy-store'

    case 'huawei-appgallery':
      return 'appgallery'
  }
}

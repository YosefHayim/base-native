import type { BrandIconName } from '../icons/brand-icon-registry'

export type MobileAppStore =
  | 'google-play'
  | 'apple-app-store'
  | 'samsung-galaxy-store'
  | 'huawei-appgallery'

export type MobileAppStoreSize = 'md' | 'lg'

export interface StoreButtonMetrics {
  height: number
  corner: number
  markSide: number
  gap: number
  paddingHorizontal: number
  eyebrowSize: number
  eyebrowLineHeight: number
  storeNameSize: number
  storeNameLineHeight: number
}

interface StoreWords {
  eyebrow: string
  storeName: string
}

// Apple asks for 40 or more, and Apple and Google for an empty quarter of the
// height around their badge. The same quarter is kept inside the line:
// https://developer.apple.com/app-store/marketing/guidelines/
// https://partnermarketinghub.withgoogle.com/brands/google-play/google-play/lockups-icons-badges/
export function readStoreButtonMetrics(
  size: MobileAppStoreSize,
): StoreButtonMetrics {
  switch (size) {
    case 'md':
      return {
        height: 40,
        corner: 7,
        markSide: 24,
        gap: 8,
        paddingHorizontal: 10,
        eyebrowSize: 10,
        eyebrowLineHeight: 12,
        storeNameSize: 18,
        storeNameLineHeight: 21,
      }

    case 'lg':
      return {
        height: 52,
        corner: 9,
        markSide: 31,
        gap: 10,
        paddingHorizontal: 13,
        eyebrowSize: 12,
        eyebrowLineHeight: 15,
        storeNameSize: 23,
        storeNameLineHeight: 27,
      }
  }
}

// What the stores write on their own English badges.
export function readStoreWords(store: MobileAppStore): StoreWords {
  switch (store) {
    case 'google-play':
      return { eyebrow: 'GET IT ON', storeName: 'Google Play' }

    case 'apple-app-store':
      return { eyebrow: 'Download on the', storeName: 'App Store' }

    case 'samsung-galaxy-store':
      return { eyebrow: 'Available on', storeName: 'Galaxy Store' }

    case 'huawei-appgallery':
      return { eyebrow: 'Explore it on', storeName: 'AppGallery' }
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

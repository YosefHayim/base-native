export type MobileAppStore =
  | 'google-play'
  | 'apple-app-store'
  | 'samsung-galaxy-store'
  | 'huawei-appgallery'

export type MobileAppStoreSize = 'md' | 'lg'

export interface StoreButtonMetrics {
  eyebrowSize: number
  height: number
  markSide: number
  minWidth: number
  paddingHorizontal: number
  storeNameSize: number
}

export type StoreGlyphShape =
  | {
      d: string
      fillOpacity?: number
      kind: 'path'
      stroke?: boolean
      strokeLinecap?: 'round'
      strokeLinejoin?: 'round'
      strokeWidth?: number
    }
  | {
      height: number
      kind: 'rect'
      rx: number
      width: number
      x: number
      y: number
    }
  | {
      cx: number
      cy: number
      kind: 'circle'
      r: number
    }

export interface StoreGlyphDefinition {
  shapes: readonly StoreGlyphShape[]
  source: string
  viewBox: string
}

export function readStoreButtonMetrics(
  size: MobileAppStoreSize,
): StoreButtonMetrics {
  switch (size) {
    case 'md':
      return {
        eyebrowSize: 8,
        height: 40,
        markSide: 24,
        minWidth: 156,
        paddingHorizontal: 12,
        storeNameSize: 14,
      }

    case 'lg':
      return {
        eyebrowSize: 10,
        height: 52,
        markSide: 30,
        minWidth: 190,
        paddingHorizontal: 16,
        storeNameSize: 18,
      }
  }
}

export function readStoreGlyphDefinition(
  store: MobileAppStore,
): StoreGlyphDefinition {
  const definition = storeGlyphDefinitions[store]
  const isMissing = definition == null

  if (isMissing) {
    throw new Error(`store glyph name is unknown: ${String(store)}`)
  }

  return definition
}

const STORE_GLYPH_VIEW_BOX = '0 0 24 24'
const GOOGLE_PLAY_SOURCE = 'https://play.google.com/intl/en_us/badges/'
const APPLE_SOURCE =
  'https://developer.apple.com/app-store/marketing/guidelines/'

const storeGlyphDefinitions: Record<MobileAppStore, StoreGlyphDefinition> = {
  'google-play': {
    shapes: [
      {
        d: 'M3.2 3.4c-.7.5-1.1 1.3-1.1 2.2v12.8c0 .9.4 1.7 1.1 2.2l7.4-8.6V12L3.2 3.4Z',
        fillOpacity: 0.45,
        kind: 'path',
      },
      {
        d: 'M3.2 3.4 15.6 10l-4.2 2.4L3.2 3.4Z',
        fillOpacity: 0.7,
        kind: 'path',
      },
      {
        d: 'M11.4 11.6 15.6 14l-12.4 8.6 8.2-11Z',
        fillOpacity: 0.9,
        kind: 'path',
      },
      {
        d: 'M11.4 11.6 15.6 14l-4.2 2.4v-4.8Z',
        kind: 'path',
      },
    ],
    source: GOOGLE_PLAY_SOURCE,
    viewBox: STORE_GLYPH_VIEW_BOX,
  },
  'apple-app-store': {
    shapes: [
      {
        d: 'M12.1 7.8C9.6 5.5 5.2 6.7 5.2 11.7c0 3.8 2.5 7.3 5 7.3 1 0 1.6-.6 2.1-.6.6 0 1.2.6 2.2.6 2.5 0 5-3.5 5-7.3 0-5-4.4-6.2-6.9-3.9Z',
        kind: 'path',
      },
      {
        d: 'M12.2 7.9c.1-2.2 1.6-3.6 3.8-3.9-.2 2.2-1.6 3.7-3.8 3.9Z',
        kind: 'path',
      },
    ],
    // Recreated mark for the UI kit. Apple requires provided badge artwork for real marketing.
    source: APPLE_SOURCE,
    viewBox: STORE_GLYPH_VIEW_BOX,
  },
  'samsung-galaxy-store': {
    shapes: [
      {
        d: 'M5.2 8.4h13.6l.9 11.4H4.3L5.2 8.4Z',
        kind: 'path',
        stroke: true,
        strokeLinejoin: 'round',
        strokeWidth: 1.8,
      },
      {
        d: 'M8.7 8.4V6.6a3.3 3.3 0 0 1 6.6 0v1.8',
        kind: 'path',
        stroke: true,
        strokeLinecap: 'round',
        strokeWidth: 1.8,
      },
      {
        d: 'm12 10.8.8 1.7 1.9.2-1.4 1.4.4 1.9-1.7-.9-1.7.9.4-1.9-1.4-1.4 1.9-.2.8-1.7Z',
        kind: 'path',
      },
    ],
    source: 'recreated for the UI kit',
    viewBox: STORE_GLYPH_VIEW_BOX,
  },
  'huawei-appgallery': {
    shapes: [
      { height: 6.6, kind: 'rect', rx: 1.6, width: 6.6, x: 3.4, y: 3.4 },
      { height: 6.6, kind: 'rect', rx: 1.6, width: 6.6, x: 14, y: 3.4 },
      { height: 6.6, kind: 'rect', rx: 1.6, width: 6.6, x: 3.4, y: 14 },
      { height: 6.6, kind: 'rect', rx: 1.6, width: 6.6, x: 14, y: 14 },
      { cx: 12, cy: 12, kind: 'circle', r: 2.1 },
    ],
    source: 'recreated for the UI kit',
    viewBox: STORE_GLYPH_VIEW_BOX,
  },
}

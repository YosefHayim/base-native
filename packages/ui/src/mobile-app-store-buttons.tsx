import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type MobileAppStore =
  | 'google-play'
  | 'apple-app-store'
  | 'samsung-galaxy-store'
  | 'huawei-appgallery'

export type MobileAppStoreVariant = 'filled' | 'outlined'
export type MobileAppStoreSize = 'm' | 'l'

interface StoreMarkProps {
  color: string
  side: number
}

interface StoreGlyphProps extends StoreMarkProps {
  store: MobileAppStore
}

interface StoreButtonMetrics {
  eyebrowSize: number
  height: number
  markSide: number
  minWidth: number
  paddingHorizontal: number
  storeNameSize: number
}

interface StoreButtonPalette {
  border: string
  ink: string
  plate: string
}

interface MobileAppStoreButtonProps {
  eyebrow: string
  store: MobileAppStore
  storeName: string
  entrance?: EntrancePreset
  size?: MobileAppStoreSize
  variant?: MobileAppStoreVariant
}

function GooglePlayMark({ color, side }: StoreMarkProps) {
  return (
    <Svg height={side} viewBox={storeMarkViewBox} width={side}>
      <Path d={playLeftPath} fill={color} fillOpacity={0.45} />
      <Path d={playTopPath} fill={color} fillOpacity={0.7} />
      <Path d={playBottomPath} fill={color} fillOpacity={0.9} />
      <Path d={playGlyphPath} fill={color} />
    </Svg>
  )
}

function AppleStoreMark({ color, side }: StoreMarkProps) {
  return (
    <Svg height={side} viewBox={storeMarkViewBox} width={side}>
      <Path d={appleBodyPath} fill={color} />
      <Path d={appleLeafPath} fill={color} />
    </Svg>
  )
}

function GalaxyStoreMark({ color, side }: StoreMarkProps) {
  return (
    <Svg height={side} viewBox={storeMarkViewBox} width={side}>
      <Path
        d={galaxyBagPath}
        fill="none"
        stroke={color}
        strokeLinejoin="round"
        strokeWidth={1.8}
      />
      <Path
        d={galaxyHandlePath}
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.8}
      />
      <Path d={galaxyStarPath} fill={color} />
    </Svg>
  )
}

function AppGalleryMark({ color, side }: StoreMarkProps) {
  return (
    <Svg height={side} viewBox={storeMarkViewBox} width={side}>
      <Rect fill={color} height="6.6" rx="1.6" width="6.6" x="3.4" y="3.4" />
      <Rect fill={color} height="6.6" rx="1.6" width="6.6" x="14" y="3.4" />
      <Rect fill={color} height="6.6" rx="1.6" width="6.6" x="3.4" y="14" />
      <Rect fill={color} height="6.6" rx="1.6" width="6.6" x="14" y="14" />
      <Circle cx="12" cy="12" fill={color} r="2.1" />
    </Svg>
  )
}

function StoreGlyph({ color, side, store }: StoreGlyphProps): ReactNode {
  switch (store) {
    case 'google-play':
      return <GooglePlayMark color={color} side={side} />

    case 'apple-app-store':
      return <AppleStoreMark color={color} side={side} />

    case 'samsung-galaxy-store':
      return <GalaxyStoreMark color={color} side={side} />

    case 'huawei-appgallery':
      return <AppGalleryMark color={color} side={side} />
  }
}

export function MobileAppStoreButton({
  entrance = 'rise',
  eyebrow,
  size = 'm',
  store,
  storeName,
  variant = 'filled',
}: MobileAppStoreButtonProps) {
  const metrics = readStoreButtonMetrics(size)
  const palette = readStoreButtonPalette(variant)
  const plateLook = {
    backgroundColor: palette.plate,
    borderColor: palette.border,
    height: metrics.height,
    minWidth: metrics.minWidth,
    paddingHorizontal: metrics.paddingHorizontal,
  }
  const entranceLook = { height: metrics.height }

  return (
    <Entrance preset={entrance} style={entranceLook}>
      <View
        accessible
        accessibilityLabel={`${eyebrow} ${storeName}`}
        style={[looks.plate, plateLook]}
      >
        <StoreGlyph color={palette.ink} side={metrics.markSide} store={store} />

        <View style={looks.words}>
          <Text
            style={[
              looks.eyebrow,
              { color: palette.ink, fontSize: metrics.eyebrowSize },
            ]}
          >
            {eyebrow}
          </Text>

          <Text
            style={[
              looks.storeName,
              { color: palette.ink, fontSize: metrics.storeNameSize },
            ]}
          >
            {storeName}
          </Text>
        </View>
      </View>
    </Entrance>
  )
}

const looks = StyleSheet.create({
  plate: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: theme.actionGap,
    borderWidth: 1,
    borderRadius: theme.radiusMedium,
  },
  words: {
    flexShrink: 1,
    gap: 1,
  },
  eyebrow: {
    fontWeight: '500',
    letterSpacing: 0.4,
  },
  storeName: {
    fontWeight: '700',
    letterSpacing: -0.2,
  },
})

export function readStoreButtonMetrics(
  size: MobileAppStoreSize,
): StoreButtonMetrics {
  switch (size) {
    case 'm':
      return {
        eyebrowSize: 8,
        height: theme.controlHeightLarge,
        markSide: 24,
        minWidth: 156,
        paddingHorizontal: 12,
        storeNameSize: 14,
      }

    case 'l':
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

export function readStoreButtonPalette(
  variant: MobileAppStoreVariant,
): StoreButtonPalette {
  switch (variant) {
    case 'filled':
      return {
        border: theme.foreground,
        ink: theme.primaryForeground,
        plate: theme.foreground,
      }

    case 'outlined':
      return {
        border: theme.foreground,
        ink: theme.foreground,
        plate: theme.background,
      }
  }
}

const storeMarkViewBox = '0 0 24 24'

const playLeftPath =
  'M3.2 3.4c-.7.5-1.1 1.3-1.1 2.2v12.8c0 .9.4 1.7 1.1 2.2l7.4-8.6V12L3.2 3.4Z'

const playTopPath = 'M3.2 3.4 15.6 10l-4.2 2.4L3.2 3.4Z'

const playBottomPath = 'M11.4 11.6 15.6 14l-12.4 8.6 8.2-11Z'

const playGlyphPath = 'M11.4 11.6 15.6 14l-4.2 2.4v-4.8Z'

const appleBodyPath =
  'M12.1 7.8C9.6 5.5 5.2 6.7 5.2 11.7c0 3.8 2.5 7.3 5 7.3 1 0 1.6-.6 2.1-.6.6 0 1.2.6 2.2.6 2.5 0 5-3.5 5-7.3 0-5-4.4-6.2-6.9-3.9Z'

const appleLeafPath =
  'M12.2 7.9c.1-2.2 1.6-3.6 3.8-3.9-.2 2.2-1.6 3.7-3.8 3.9Z'

const galaxyBagPath =
  'M5.2 8.4h13.6l.9 11.4H4.3L5.2 8.4Z'

const galaxyHandlePath = 'M8.7 8.4V6.6a3.3 3.3 0 0 1 6.6 0v1.8'

const galaxyStarPath =
  'm12 10.8.8 1.7 1.9.2-1.4 1.4.4 1.9-1.7-.9-1.7.9.4-1.9-1.4-1.4 1.9-.2.8-1.7Z'

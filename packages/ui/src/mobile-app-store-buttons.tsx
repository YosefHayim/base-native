import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'
import { Circle, Path, Rect, Svg } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import {
  type MobileAppStore,
  type MobileAppStoreSize,
  readStoreButtonMetrics,
  readStoreGlyphDefinition,
  type StoreGlyphShape,
} from './mobile-app-store-registry'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export type MobileAppStoreVariant = 'default' | 'outline'

export {
  type MobileAppStore,
  type MobileAppStoreSize,
  readStoreButtonMetrics,
} from './mobile-app-store-registry'

interface StoreGlyphProps {
  color: string
  side: number
  store: MobileAppStore
}

interface StorePalette {
  border: string
  ink: string
  plate: string
}

interface MobileAppStoreButtonProps {
  eyebrow: string
  store: MobileAppStore
  storeName: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
  size?: MobileAppStoreSize
  variant?: MobileAppStoreVariant
}

function StoreGlyph({ color, side, store }: StoreGlyphProps): ReactNode {
  const definition = readStoreGlyphDefinition(store)

  return (
    <Svg height={side} viewBox={definition.viewBox} width={side}>
      {definition.shapes.map(function insertShape(shape, index) {
        return drawGlyphShape(shape, color, index)
      })}
    </Svg>
  )
}

export function MobileAppStoreButton({
  entrance = 'rise',
  eyebrow,
  size = 'md',
  store,
  storeName,
  style,
  variant = 'default',
}: MobileAppStoreButtonProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const metrics = readStoreButtonMetrics(size)
  const palette = readStoreButtonPalette(variant, theme)
  const plateLook = {
    backgroundColor: palette.plate,
    borderColor: palette.border,
    height: metrics.height,
    minWidth: metrics.minWidth,
    paddingHorizontal: metrics.paddingHorizontal,
  }
  const entranceLook = { height: metrics.height }

  return (
    <Entrance preset={entrance} style={[entranceLook, style]}>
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

function describeLooks(theme: Theme) {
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

  return looks
}

function drawGlyphShape(
  shape: StoreGlyphShape,
  color: string,
  index: number,
): ReactNode {
  if (shape.kind === 'rect') {
    return (
      <Rect
        fill={color}
        height={shape.height}
        key={index}
        rx={shape.rx}
        width={shape.width}
        x={shape.x}
        y={shape.y}
      />
    )
  }

  if (shape.kind === 'circle') {
    return (
      <Circle
        cx={shape.cx}
        cy={shape.cy}
        fill={color}
        key={index}
        r={shape.r}
      />
    )
  }

  const isStroked = shape.stroke == true
  const optionalLook = {
    ...(shape.fillOpacity == null ? {} : { fillOpacity: shape.fillOpacity }),
    ...(isStroked ? { stroke: color } : {}),
    ...(shape.strokeLinecap == null
      ? {}
      : { strokeLinecap: shape.strokeLinecap }),
    ...(shape.strokeLinejoin == null
      ? {}
      : { strokeLinejoin: shape.strokeLinejoin }),
    ...(shape.strokeWidth == null ? {} : { strokeWidth: shape.strokeWidth }),
  }

  return (
    <Path
      d={shape.d}
      fill={isStroked ? 'none' : color}
      key={index}
      {...optionalLook}
    />
  )
}

export function readStoreButtonPalette(
  variant: MobileAppStoreVariant,
  theme: Theme,
): StorePalette {
  switch (variant) {
    case 'default':
      return {
        border: theme.foreground,
        ink: theme.background,
        plate: theme.foreground,
      }

    case 'outline':
      return {
        border: theme.foreground,
        ink: theme.foreground,
        plate: theme.background,
      }
  }
}

prepareLooks(describeLooks)

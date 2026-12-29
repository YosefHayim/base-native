// Follows the open source component of Untitled UI under the MIT License.
// Copyright (c) 2025 Untitled UI. Keep this note and the full license with it:
// https://github.com/touchmade/touchmade/blob/main/packages/ui/licenses/untitled-ui.txt
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { BrandIcon } from '../icons/brand-icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  type MobileAppStore,
  type MobileAppStoreSize,
  readStoreBrand,
  readStoreButtonMetrics,
} from './mobile-app-store-registry'

export type MobileAppStoreVariant = 'default' | 'outline'

export {
  type MobileAppStore,
  type MobileAppStoreSize,
  readStoreButtonMetrics,
} from './mobile-app-store-registry'

interface StorePalette {
  border: string
  ink: string
  plate: string
}

interface StoreFaceProps {
  eyebrow: string
  ink: string
  size: MobileAppStoreSize
  store: MobileAppStore
  storeName: string
}

interface PressState {
  pressed: boolean
}

interface MobileAppStoreButtonProps {
  eyebrow: string
  store: MobileAppStore
  storeName: string
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
  size?: MobileAppStoreSize
  variant?: MobileAppStoreVariant
}

function StoreFace({ eyebrow, ink, size, store, storeName }: StoreFaceProps) {
  const looks = useLooks(describeLooks)
  const metrics = readStoreButtonMetrics(size)
  const eyebrowLook = {
    color: ink,
    fontSize: metrics.eyebrowSize,
    lineHeight: metrics.eyebrowLineHeight,
  }
  const storeNameLook = {
    color: ink,
    fontSize: metrics.storeNameSize,
    lineHeight: metrics.storeNameLineHeight,
  }

  return (
    <>
      <StoreMark ink={ink} side={metrics.markSide} store={store} />

      <View style={looks.words}>
        <Text numberOfLines={1} style={[looks.eyebrow, eyebrowLook]}>
          {eyebrow}
        </Text>

        <Text numberOfLines={1} style={[looks.storeName, storeNameLook]}>
          {storeName}
        </Text>
      </View>
    </>
  )
}

interface StoreMarkProps {
  ink: string
  side: number
  store: MobileAppStore
}

function StoreMark({ ink, side, store }: StoreMarkProps) {
  const brand = readStoreBrand(store)

  // Apple's logo has no colors of its own. The other three keep theirs.
  if (brand == 'apple') {
    const appleLook = { marginHorizontal: -side * APPLE_EMPTY_SIDE_SHARE }

    return (
      <BrandIcon
        color={ink}
        height={side}
        name={brand}
        style={appleLook}
        width={side}
      />
    )
  }

  return <BrandIcon height={side} name={brand} width={side} />
}

// The apple is narrower than its square. Without this it sits too far in.
const APPLE_EMPTY_SIDE_SHARE = 0.08

export function MobileAppStoreButton({
  entrance,
  eyebrow,
  onPress,
  size = 'md',
  store,
  storeName,
  style,
  variant = 'default',
}: MobileAppStoreButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const metrics = readStoreButtonMetrics(size)
  const palette = readStoreButtonPalette(variant, design)
  const spokenName = `${eyebrow} ${storeName}`
  const plateLook = {
    backgroundColor: palette.plate,
    borderColor: palette.border,
    gap: metrics.gap,
    minHeight: metrics.height,
    minWidth: metrics.minWidth,
    paddingHorizontal: metrics.paddingHorizontal,
  }
  const face = (
    <StoreFace
      eyebrow={eyebrow}
      ink={palette.ink}
      size={size}
      store={store}
      storeName={storeName}
    />
  )

  function pickPressedLook({ pressed }: PressState) {
    if (pressed) {
      return [looks.plate, plateLook, looks.pressed]
    }

    return [looks.plate, plateLook]
  }

  if (onPress == null) {
    return (
      <Entrance preset={entrance} style={style}>
        <View
          accessible
          accessibilityLabel={spokenName}
          style={[looks.plate, plateLook]}
        >
          {face}
        </View>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={style}>
      <Pressable
        accessibilityLabel={spokenName}
        accessibilityRole="link"
        hitSlop={readTouchMargin(metrics.height)}
        style={pickPressedLook}
        onPress={onPress}
      >
        {face}
      </Pressable>
    </Entrance>
  )
}

const COMFORTABLE_TOUCH_HEIGHT = 44

function readTouchMargin(buttonHeight: number): number {
  if (buttonHeight >= COMFORTABLE_TOUCH_HEIGHT) {
    return 0
  }

  return (COMFORTABLE_TOUCH_HEIGHT - buttonHeight) / 2
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    plate: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    pressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
    words: {
      flexShrink: 1,
    },
    eyebrow: {
      fontWeight: '500',
    },
    storeName: {
      fontWeight: '600',
      letterSpacing: -0.3,
    },
  })

  return looks
}

export function readStoreButtonPalette(
  variant: MobileAppStoreVariant,
  design: Design,
): StorePalette {
  switch (variant) {
    case 'default':
      return {
        border: design.foreground,
        ink: design.background,
        plate: design.foreground,
      }

    case 'outline':
      return {
        border: design.foreground,
        ink: design.foreground,
        plate: design.background,
      }
  }
}

prepareLooks(describeLooks)
